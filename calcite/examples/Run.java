// Runs the saved examples on a real build of Apache Calcite. See "Running it" in ../SOURCES.md.
// Usage: java -cp <sqllineClasspath.jar> Run.java <examples folder> <file with statements>
// Each SQL statement ends with a semicolon. Lines that start with an exclamation mark are commands:
//   !set name=value     a connection property, for the connections that follow
//   !connect            a new connection, without a model if "!connect empty"
//   !stages             print the plan after each step of the next statements
//   !java               print the Java code that Calcite generates
//   !sent               print each query that an adapter sends to another system
//   !demo name          call the method of that name below
import java.io.PrintStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.*;
import java.util.*;
import java.util.function.Consumer;
import org.apache.calcite.adapter.enumerable.EnumerableConvention;
import org.apache.calcite.adapter.enumerable.EnumerableRules;
import org.apache.calcite.jdbc.CalciteConnection;
import org.apache.calcite.plan.*;
import org.apache.calcite.plan.hep.*;
import org.apache.calcite.plan.volcano.VolcanoPlanner;
import org.apache.calcite.rel.RelNode;
import org.apache.calcite.rel.RelRoot;
import org.apache.calcite.rel.rules.CoreRules;
import org.apache.calcite.runtime.Hook;
import org.apache.calcite.sql.SqlExplainLevel;
import org.apache.calcite.sql.SqlNode;
import org.apache.calcite.sql.fun.SqlStdOperatorTable;
import org.apache.calcite.sql.parser.SqlParser;
import org.apache.calcite.tools.*;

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
      case "demo" -> Run.class.getDeclaredMethod(rest).invoke(null);
      default -> throw new IllegalArgumentException("no command " + c[0]);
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

  // The chain of causes, the first line of each message, without repeated ones
  static void error(Throwable e) {
    Set<String> seen = new LinkedHashSet<>();
    for (; e != null; e = e.getCause()) {
      if (!(e instanceof java.lang.reflect.InvocationTargetException)) {
        seen.add(e.getClass().getSimpleName() + ": " + String.valueOf(e.getMessage()).strip().split("\r?\n")[0]);
      }
    }
    seen.forEach(s -> out.println("error " + s));
  }
}
