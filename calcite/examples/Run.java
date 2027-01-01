// Runs the saved examples on a real build of Apache Calcite. See "Running it" in ../SOURCES.md.
// Usage: java -cp <sqllineClasspath.jar> Run.java <examples folder> <file with statements>
// Each SQL statement ends with a semicolon. Lines that start with an exclamation mark are commands:
//   !set name=value     a connection property, for the connections that follow
//   !connect            a new connection, without a model if "!connect empty"
//   !stages             print the plan after each step of the next statements
//   !java               print the Java code that Calcite generates
//   !sent               print each query that an adapter sends to another system
//   !tree statement     print the tree that the parser makes, and the statement after validation
//   !rules statement    print the plan, and the rules that the cost-based planner used
//   !sets statement     the same, and all steps that this planner kept
//   !other statement    send a statement to the other database, HSQLDB, without Calcite
//   !demo name          call the method of that name below
import java.io.PrintStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.*;
import java.util.*;
import java.util.function.Consumer;
import org.apache.calcite.DataContext;
import org.apache.calcite.adapter.enumerable.EnumerableConvention;
import org.apache.calcite.adapter.enumerable.EnumerableRules;
import org.apache.calcite.jdbc.CalciteConnection;
import org.apache.calcite.linq4j.Enumerable;
import org.apache.calcite.linq4j.Linq4j;
import org.apache.calcite.plan.*;
import org.apache.calcite.plan.hep.*;
import org.apache.calcite.plan.volcano.VolcanoPlanner;
import org.apache.calcite.rel.RelNode;
import org.apache.calcite.rel.RelRoot;
import org.apache.calcite.rel.rel2sql.RelToSqlConverter;
import org.apache.calcite.rel.rules.CoreRules;
import org.apache.calcite.rex.RexCall;
import org.apache.calcite.rex.RexLiteral;
import org.apache.calcite.rex.RexNode;
import org.apache.calcite.runtime.Hook;
import org.apache.calcite.schema.FilterableTable;
import org.apache.calcite.rel.type.RelDataType;
import org.apache.calcite.rel.type.RelDataTypeFactory;
import org.apache.calcite.schema.ScannableTable;
import org.apache.calcite.schema.SchemaPlus;
import org.apache.calcite.schema.Statistic;
import org.apache.calcite.schema.Statistics;
import org.apache.calcite.schema.impl.AbstractTable;
import org.apache.calcite.schema.impl.ScalarFunctionImpl;
import org.apache.calcite.schema.impl.ViewTable;
import org.apache.calcite.sql.*;
import org.apache.calcite.sql.dialect.MssqlSqlDialect;
import org.apache.calcite.sql.fun.SqlStdOperatorTable;
import org.apache.calcite.sql.parser.SqlParser;
import org.apache.calcite.sql.type.SqlTypeName;
import org.apache.calcite.tools.*;
import org.apache.calcite.util.ImmutableBitSet;

public class Run {
  static String folder;
  static Properties settings = new Properties();
  static Connection connection;
  static final PrintStream out = System.out;

  public static void main(String[] args) throws Exception {
    folder = args[0].replace('\\', '/');
    StringBuilder sql = new StringBuilder();
    for (String line : Files.readAllLines(Path.of(args[1]))) {
      if (line.startsWith("!") && sql.toString().isBlank()) {
        try {
          command(line.substring(1).split(" ", 2));
        } catch (Throwable e) {
          error(e);
        }
        continue;
      }
      sql.append(line).append('\n');
      if (line.stripTrailing().endsWith(";")) {
        String text = sql.toString().strip();
        statement(text.substring(0, text.length() - 1));
        sql.setLength(0);
      }
    }
  }

  static void command(String[] c) throws Exception {
    String rest = c.length > 1 ? c[1].strip() : "";
    switch (c[0]) {
      case "set" -> {
        String[] pair = rest.split("=", 2);
        settings.setProperty(pair[0], pair[1].replace("{examples}", folder));
        connection = null;
      }
      case "connect" -> connection = connect(!rest.equals("empty"));
      case "stages" -> {
        show(Hook.CONVERTED, "converted");
        show(Hook.TRIMMED, "trimmed");
        Hook.PLAN_BEFORE_IMPLEMENTATION.addThread((Consumer<RelRoot>) r -> out.println("-- best\n" + plan(r.rel)));
      }
      case "java" -> Hook.JAVA_PLAN.addThread((Consumer<String>) s -> out.println("-- java\n" + s));
      case "sent" -> Hook.QUERY_PLAN.addThread((Consumer<Object>) s -> out.println("-- sent\n" + s));
      case "tree" -> tree(rest);
      case "rules" -> search(rest, false);
      case "sets" -> search(rest, true);
      case "other" -> {
        try (Connection direct = DriverManager.getConnection("jdbc:hsqldb:mem:shop", "SA", "");
            Statement s = direct.createStatement()) {
          if (s.execute(rest)) {
            print(s.getResultSet());
          }
        }
      }
      case "demo" -> {
        if (connection == null) {
          connection = connect(true);
        }
        Run.class.getDeclaredMethod(rest).invoke(null);
      }
      default -> throw new IllegalArgumentException("no command " + c[0]);
    }
  }

  static void tree(String sql) throws Exception {
    if (connection == null) {
      connection = connect(true);
    }
    CalciteConnection c = connection.unwrap(CalciteConnection.class);
    Planner planner = Frameworks.getPlanner(Frameworks.newConfigBuilder()
        .defaultSchema(c.getRootSchema().subSchemas().get(c.getSchema())).build());
    SqlNode parsed = planner.parse(sql);
    out.println("-- parsed");
    branch(parsed, 0);
    out.println("-- validated\n" + planner.validate(parsed).toString().replace("\r", ""));
  }

  static void branch(SqlNode node, int depth) {
    String name = node.getClass().getSimpleName();
    if (node instanceof SqlCall call) {
      out.println("  ".repeat(depth) + name + " " + call.getOperator().getName());
      call.getOperandList().stream().filter(Objects::nonNull).forEach(n -> branch(n, depth + 1));
    } else if (node instanceof SqlNodeList list) {
      out.println("  ".repeat(depth) + name);
      list.forEach(n -> branch(n, depth + 1));
    } else {
      out.println("  ".repeat(depth) + name + " " + node);
    }
  }

  static void show(Hook hook, String name) {
    hook.addThread((Consumer<RelNode>) r -> out.println("-- " + name + "\n" + plan(r)));
  }

  static String plan(RelNode rel) {
    return RelOptUtil.toString(rel, SqlExplainLevel.EXPPLAN_ATTRIBUTES);
  }

  static Connection connect(boolean model) throws SQLException {
    Properties all = new Properties();
    if (model && !settings.containsKey("model")) {
      all.setProperty("model", folder + "/shop.json");
    }
    all.putAll(settings);
    return DriverManager.getConnection("jdbc:calcite:", all);
  }

  static void statement(String sql) {
    try {
      if (connection == null) {
        connection = connect(true);
      }
      try (Statement s = connection.createStatement()) {
        boolean rows = s.execute(sql);
        if (rows) {
          print(s.getResultSet());
        } else {
          out.println("changed: " + s.getUpdateCount());
        }
      }
    } catch (Throwable e) {
      error(e);
    }
  }

  static void print(ResultSet r) throws SQLException {
    ResultSetMetaData m = r.getMetaData();
    List<String> names = new ArrayList<>();
    for (int i = 1; i <= m.getColumnCount(); i++) {
      names.add(m.getColumnLabel(i));
    }
    out.println(String.join(" | ", names));
    while (r.next()) {
      List<String> row = new ArrayList<>();
      for (int i = 1; i <= names.size(); i++) {
        row.add(String.valueOf(r.getObject(i)).stripTrailing());
      }
      out.println(String.join(" | ", row));
    }
  }

  // The chain of causes: the first line of each message that an earlier one does not contain
  static void error(Throwable e) {
    List<String> seen = new ArrayList<>();
    for (; e != null; e = e.getCause()) {
      if (!(e instanceof java.lang.reflect.InvocationTargetException)) {
        String text = String.valueOf(e.getMessage()).strip().split("\r?\n")[0];
        if (seen.stream().noneMatch(s -> s.contains(text))) {
          seen.add(e.getClass().getSimpleName() + ": " + text);
        }
      }
    }
    seen.forEach(s -> out.println("error " + s));
  }

  // ---- demos: what SQL alone cannot show ----

  static void prepared() throws Exception {
    int[] classes = {0};
    try (Hook.Closeable h = Hook.JAVA_PLAN.addThread((Consumer<String>) s -> classes[0]++);
        PreparedStatement p = connection.prepareStatement("SELECT order_id, amount FROM orders WHERE amount > ?")) {
      out.println("classes after prepare: " + classes[0]);
      for (int limit : new int[] {35, 45}) {
        p.setInt(1, limit);
        out.println("above " + limit);
        print(p.executeQuery());
      }
      out.println("classes after two runs: " + classes[0]);
    }
    try (Hook.Closeable h = Hook.JAVA_PLAN.addThread((Consumer<String>) s -> classes[0]++);
        Statement s = connection.createStatement()) {
      s.executeQuery("SELECT city FROM orders");
      s.executeQuery("SELECT city FROM orders");
      out.println("classes after the same text twice: " + classes[0]);
    }
  }

  static void transaction() throws Exception {
    out.println("auto commit: " + connection.getAutoCommit());
    out.println("isolation: " + connection.getTransactionIsolation() + " (none is " + Connection.TRANSACTION_NONE + ")");
    for (String name : new String[] {"commit", "rollback"}) {
      try {
        Connection.class.getMethod(name).invoke(connection);
        out.println(name + ": no error");
      } catch (java.lang.reflect.InvocationTargetException e) {
        out.println(name + ": " + e.getCause());
      }
    }
  }

  // Cancels a statement after its first row, and counts the rows that still come
  static void cancel() throws Exception {
    for (String sql : new String[] {"SELECT city FROM orders", "SELECT * FROM (VALUES 1, 2, 3)"}) {
      try (Statement s = connection.createStatement(); ResultSet r = s.executeQuery(sql)) {
        r.next();
        s.cancel();
        int more = 0;
        try {
          while (r.next()) {
            more++;
          }
          out.println(sql + ": " + more + " more rows after cancel");
        } catch (SQLException e) {
          out.println(sql + ": " + more + " more rows after cancel, then " + e.getMessage());
        }
      }
    }
  }

  // Adds a table to one of two connections, and asks both for it
  static void two() throws Exception {
    Connection other = connect(true);
    CalciteConnection c = connection.unwrap(CalciteConnection.class);
    c.getRootSchema().subSchemas().get("SHOP").add("BIG", ViewTable.viewMacro(c.getRootSchema(),
        "SELECT * FROM orders WHERE amount > 30", List.of("SHOP"), List.of("SHOP", "BIG"), false));
    Connection first = connection;
    for (Connection each : new Connection[] {first, other}) {
      connection = each;
      out.println(each == first ? "connection A" : "connection B");
      statement("SELECT order_id, amount FROM big");
    }
    connection = first;
  }

  static String explain(String sql) throws SQLException {
    try (Statement s = connection.createStatement(); ResultSet r = s.executeQuery("EXPLAIN PLAN FOR " + sql)) {
      r.next();
      return r.getString(1).strip();
    }
  }

  // Needs a materialized view that can answer the query. Asks for the plan in this thread, and then in another one
  static void threads() throws Exception {
    String sql = "SELECT b, count(*) AS c FROM t1 GROUP BY b";
    out.println("this thread:\n" + explain(sql));
    Thread other = new Thread(() -> {
      try {
        out.println("another thread:\n" + explain(sql));
      } catch (SQLException e) {
        error(e);
      }
    });
    other.start();
    other.join();
  }

  // Changes the files of an open connection, in a folder of its own
  static void files() throws Exception {
    Path dir = Files.createTempDirectory("calcite");
    Files.writeString(dir.resolve("T.csv"), "A:int\n1\n");
    Connection first = connection;
    Properties p = new Properties();
    p.setProperty("schemaFactory", "org.apache.calcite.adapter.file.FileSchemaFactory");
    p.setProperty("schema.directory", dir.toString());
    connection = DriverManager.getConnection("jdbc:calcite:schema=S", p);
    statement("SELECT * FROM t");
    out.println("-- a new line in T.csv, and a new file U.csv");
    Files.writeString(dir.resolve("T.csv"), "A:int\n1\n2\n");
    Files.writeString(dir.resolve("U.csv"), "A:int\n9\n");
    statement("SELECT * FROM t");
    statement("SELECT * FROM u");
    out.println("-- a new column in T.csv");
    Files.writeString(dir.resolve("T.csv"), "A:int,B:int\n1,5\n");
    statement("SELECT * FROM t");
    out.println("-- a new connection");
    connection = DriverManager.getConnection("jdbc:calcite:schema=S", p);
    statement("SELECT * FROM t");
    statement("SELECT * FROM u");
    connection = first;
    for (String f : new String[] {"T.csv", "U.csv"}) {
      Files.delete(dir.resolve(f));
    }
    Files.delete(dir);
  }

  // The rules that made something new in the cost-based planner, and the alternatives that it kept
  static void search(String sql, boolean sets) throws Exception {
    if (connection == null) {
      connection = connect(true);
    }
    List<VolcanoPlanner> planners = new ArrayList<>();
    Map<String, Integer> rules = new LinkedHashMap<>();
    try (Hook.Closeable h = Hook.PLANNER.addThread((Consumer<RelOptPlanner>) p -> {
      if (p instanceof VolcanoPlanner v) {
        planners.add(v);
        v.addListener(new RelOptListener() {
          @Override public void relEquivalenceFound(RelEquivalenceEvent e) {}
          @Override public void ruleAttempted(RuleAttemptedEvent e) {}
          @Override public void relDiscarded(RelDiscardedEvent e) {}
          @Override public void relChosen(RelChosenEvent e) {}
          @Override public void ruleProductionSucceeded(RuleProductionEvent e) {
            if (e.isBefore()) {
              rules.merge(e.getRuleCall().getRule().toString(), 1, Integer::sum);
            }
          }
        });
      }
    })) {
      out.println(explain(sql));
    }
    out.println("-- rules that made a new step, and how often");
    rules.forEach((r, n) -> out.println(n + "  " + r));
    if (sets) {
      StringWriter w = new StringWriter();
      planners.get(planners.size() - 1).dump(new PrintWriter(w, true));
      String dump = w.toString();
      out.println("-- sets");
      out.println(dump.substring(dump.indexOf("Sets:")).split("Graphviz")[0].stripTrailing());
    }
  }

  // Three tables that say how many rows they have
  static void sizes() throws Exception {
    Connection c = DriverManager.getConnection("jdbc:calcite:");
    SchemaPlus root = c.unwrap(CalciteConnection.class).getRootSchema();
    List<Object[]> tables = new ArrayList<>(List.of(
        new Object[] {"BIG", 1000000d}, new Object[] {"MIDDLE", 1000d}, new Object[] {"SMALL", 10d}));
    for (int i = 1; i < 10; i++) {
      tables.add(new Object[] {"T" + i, 100d * i});
    }
    for (Object[] t : tables) {
      class Sized extends AbstractTable implements ScannableTable {
        @Override public Enumerable<Object[]> scan(DataContext context) {
          return Linq4j.emptyEnumerable();
        }
        @Override public RelDataType getRowType(RelDataTypeFactory f) {
          return f.builder().add("ID", SqlTypeName.INTEGER).add("NEXT_ID", SqlTypeName.INTEGER).build();
        }
        @Override public Statistic getStatistic() {
          return Statistics.of((Double) t[1], List.of(ImmutableBitSet.of(0)));
        }
      }
      root.add((String) t[0], new Sized());
    }
    Connection first = connection;
    connection = c;
    String where = " WHERE b.next_id = m.id AND m.next_id = s.id";
    for (String from : new String[] {
        "big b, middle m, small s" + where,
        "small s, middle m, big b" + where,
        "big b JOIN middle m ON b.next_id = m.id JOIN small s ON m.next_id = s.id",
        "small s JOIN middle m ON m.next_id = s.id JOIN big b ON b.next_id = m.id"}) {
      out.println("-- FROM " + from);
      search("SELECT b.id, m.id, s.id FROM " + from, false);
    }
    // The time differs in each run, so it is printed only if the variable TIMES exists
    for (int n = 2; n <= 8; n++) {
      StringBuilder star = new StringBuilder("SELECT * FROM big b0");
      for (int i = 1; i < n; i++) {
        star.append(" JOIN t" + i + " ON b0.next_id = t" + i + ".id");
      }
      explain(star.toString());
      long start = System.nanoTime();
      explain(star.toString());
      long ms = (System.nanoTime() - start) / 1000000;
      if (System.getenv("TIMES") != null) {
        out.println(n + " tables: " + ms + " ms");
      }
    }
    connection = first;
  }

  // The other planner: each rule replaces a part of the plan, and no cost is compared
  static void hep() throws Exception {
    if (connection == null) {
      connection = connect(true);
    }
    SchemaPlus shop = connection.unwrap(CalciteConnection.class).getRootSchema().subSchemas().get("SHOP");
    RelBuilder b = RelBuilder.create(Frameworks.newConfigBuilder().defaultSchema(shop).build());
    RelNode rel = b.scan("ORDERS")
        .project(b.field("CITY"), b.field("AMOUNT"))
        .filter(b.call(SqlStdOperatorTable.GREATER_THAN, b.field("AMOUNT"), b.literal(20)))
        .build();
    out.println("-- before");
    out.print(plan(rel));
    HepPlanner hep = new HepPlanner(new HepProgramBuilder().addRuleInstance(CoreRules.FILTER_PROJECT_TRANSPOSE).build());
    hep.setRoot(rel);
    out.println("-- after FILTER_PROJECT_TRANSPOSE");
    out.print(plan(hep.findBestExp()));
  }


  // A table that prints each row when a step reads it
  static class Loud extends AbstractTable implements ScannableTable {
    final String name;
    final Object[][] rows;
    Loud(String name, Object[][] rows) {
      this.name = name;
      this.rows = rows;
    }
    @Override public RelDataType getRowType(RelDataTypeFactory f) {
      return f.builder().add("CITY", SqlTypeName.VARCHAR, 20).add(name.equals("ORDERS") ? "AMOUNT" : "COUNTRY",
          name.equals("ORDERS") ? SqlTypeName.INTEGER : SqlTypeName.VARCHAR).build();
    }
    @Override public Statistic getStatistic() {
      return Statistics.of((double) rows.length, List.of());
    }
    @Override public Enumerable<Object[]> scan(DataContext context) {
      return Linq4j.asEnumerable(rows).where(r -> {
        out.println("  " + name + " gives " + r[0]);
        return true;
      });
    }
  }

  // Which step reads which row, and when the program gets a result
  static void pull() throws Exception {
    try (Connection c = DriverManager.getConnection("jdbc:calcite:")) {
      SchemaPlus root = c.unwrap(CalciteConnection.class).getRootSchema();
      root.add("ORDERS", new Loud("ORDERS", new Object[][] {{"Berlin", 30}, {"Paris", 10}, {"Rome", 25}}));
      root.add("CITIES", new Loud("CITIES", new Object[][] {{"Paris", "France"}, {"Berlin", "Germany"}}));
      for (String sql : new String[] {
          "SELECT city FROM orders WHERE amount > 20",
          "SELECT city FROM orders WHERE amount > 20 ORDER BY amount",
          "SELECT o.city, c.country FROM orders o JOIN cities c ON o.city = c.city",
          "SELECT city FROM orders LIMIT 1"}) {
        out.println("-- " + sql);
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery("EXPLAIN PLAN FOR " + sql)) {
          r.next();
          out.print(r.getString(1));
        }
        try (Statement s = c.createStatement(); ResultSet r = s.executeQuery(sql)) {
          out.println("executeQuery returned");
          while (r.next()) {
            out.println("the program gets " + r.getString(1));
          }
        }
      }
    }
  }

  // Java methods that become SQL functions: one with a new name, and one with the name of a function that exists
  static void functions() throws Exception {
    SchemaPlus shop = connection.unwrap(CalciteConnection.class).getRootSchema().subSchemas().get("SHOP");
    shop.add("BITS", ScalarFunctionImpl.create(Integer.class, "bitCount"));
    shop.add("UPPER", ScalarFunctionImpl.create(java.util.regex.Pattern.class, "quote"));
    statement("SELECT amount, bits(amount) AS b FROM orders WHERE order_id < 3");
    statement("SELECT name, upper(name) AS u FROM cities");
    statement("SELECT bits(CAST(NULL AS INTEGER)) AS b");
  }

  // The parts of Calcite without a connection: text to plan, plan to text, and a plan without text
  static void parts() throws Exception {
    SchemaPlus shop = connection.unwrap(CalciteConnection.class).getRootSchema().subSchemas().get("SHOP");
    FrameworkConfig config = Frameworks.newConfigBuilder().defaultSchema(shop).build();
    try (Planner planner = Frameworks.getPlanner(config)) {
      SqlNode tree = planner.parse("SELECT city, sum(amount) AS total FROM orders GROUP BY city LIMIT 2");
      RelNode rel = planner.rel(planner.validate(tree)).rel;
      out.print(plan(rel));
      out.println("-- as SQL of another database");
      out.println(new RelToSqlConverter(MssqlSqlDialect.DEFAULT).visitRoot(rel).asStatement()
          .toSqlString(MssqlSqlDialect.DEFAULT).getSql());
    }
    RelBuilder b = RelBuilder.create(config);
    RelNode built = b.scan("ORDERS")
        .filter(b.greaterThan(b.field("AMOUNT"), b.literal(20)))
        .aggregate(b.groupKey("CITY"), b.sum(b.field("AMOUNT")).as("TOTAL"))
        .build();
    out.println("-- built in Java");
    out.print(plan(built));
    try (PreparedStatement s = connection.unwrap(RelRunner.class).prepareStatement(built)) {
      print(s.executeQuery());
    }
  }

  // A table of ten numbers that applies a condition on its column itself
  static class Numbers extends AbstractTable implements FilterableTable {
    @Override public RelDataType getRowType(RelDataTypeFactory f) {
      return f.builder().add("N", SqlTypeName.INTEGER).build();
    }
    @Override public Enumerable<Object[]> scan(DataContext context, List<RexNode> filters) {
      int from = 0;
      for (Iterator<RexNode> i = filters.iterator(); i.hasNext();) {
        if (i.next() instanceof RexCall c && c.isA(SqlKind.GREATER_THAN) && c.operands.get(1) instanceof RexLiteral v) {
          from = Math.max(from, v.getValueAs(Integer.class) + 1);
          i.remove();
        }
      }
      out.println("the table starts at " + from + ", conditions left for Calcite: " + filters);
      List<Object[]> rows = new ArrayList<>();
      for (int n = from; n < 10; n++) {
        rows.add(new Object[] {n});
      }
      return Linq4j.asEnumerable(rows);
    }
  }

  static void table() throws Exception {
    connection.unwrap(CalciteConnection.class).getRootSchema().add("NUMBERS", new Numbers());
    statement("SELECT n FROM numbers WHERE n > 5 AND mod(n, 2) = 0");
    statement("SELECT n FROM numbers WHERE n > 5");
    statement("SELECT n FROM numbers WHERE n > 5 AND n <> 7");
  }

  // A rule that is not in the standard list, added to the planner of each query
  static void rule() throws Exception {
    String sql = "SELECT city FROM orders ORDER BY amount DESC LIMIT 3";
    out.println(explain(sql));
    try (Hook.Closeable h = Hook.PLANNER.addThread((Consumer<RelOptPlanner>) p -> p.addRule(EnumerableRules.ENUMERABLE_LIMIT_SORT_RULE))) {
      out.println("-- with ENUMERABLE_LIMIT_SORT_RULE");
      out.print(explain(sql));
    }
  }

  // A join that sends the keys of the left rows to the other database, without the other kinds of join
  static void batch() throws Exception {
    try (Hook.Closeable h = Hook.PLANNER.addThread((Consumer<RelOptPlanner>) p -> {
      p.removeRule(EnumerableRules.ENUMERABLE_JOIN_RULE);
      p.removeRule(EnumerableRules.ENUMERABLE_MERGE_JOIN_RULE);
      p.addRule(EnumerableRules.ENUMERABLE_BATCH_NESTED_LOOP_JOIN_RULE);
    })) {
      statement("SELECT c.country, s.amount FROM cities AS c JOIN db.sales AS s ON s.city = CAST(c.name AS VARCHAR(20))");
    }
  }
}
