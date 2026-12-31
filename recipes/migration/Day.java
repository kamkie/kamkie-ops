import java.time.LocalDate;

public final class Day {
    public static String next(String day) {
        return LocalDate.parse(day).plusDays(1).toString();
    }
}
