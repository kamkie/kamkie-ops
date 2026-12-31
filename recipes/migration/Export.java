public final class Export {
    public static void main(String[] args) {
        String actual = Day.next("2024-02-28");
        if (!"2024-02-29".equals(actual)) throw new AssertionError(actual);
        System.out.println("export " + actual);
    }
}
