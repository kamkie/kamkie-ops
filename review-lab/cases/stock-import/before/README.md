# Stock import

`importStock(stock, lines)` adds deliveries to a `Map` of product code to quantity. Each line is `code,quantity`, and `lines` can be any async iterable. The same product can appear more than once.

If a line is invalid the import fails with its line number. The operator corrects the file and imports it again.

Run the checks with `npm test`.
