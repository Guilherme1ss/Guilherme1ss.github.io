let
    Fonte = Excel.CurrentWorkbook(){[Name = "Fila"]}[Content],
    Tipos = Table.TransformColumnTypes(Fonte, {
        {"Placa", type text}, {"Loja", type text},
        {"DataCompra", type date}, {"DataPatio", type date}, {"Custo", Currency.Type}
    }),
    Hoje = Date.From(DateTime.LocalNow()),
    Espera = Table.AddColumn(Tipos, "DiasEsperando", each
        if [DataPatio] = null then Duration.Days(Hoje - [DataCompra])
        else Duration.Days([DataPatio] - [DataCompra]), Int64.Type),
    Situacao = Table.AddColumn(Espera, "Situacao", each
        if [DataPatio] <> null then "No pátio"
        else if [DiasEsperando] > 15 then "Atrasado"
        else "A caminho", type text),
    Ordenado = Table.Sort(Situacao, {{"DiasEsperando", Order.Descending}})
in
    Ordenado
