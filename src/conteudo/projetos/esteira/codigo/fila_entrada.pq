let
    Sql = "
        SELECT posicao, chassi, placa, marca, modelo, loja, dias, custo
        FROM `projeto.estoque.fila_entrada`
        WHERE posicao >= DATE_SUB(CURRENT_DATE(), INTERVAL 60 DAY)
    ",
    Projeto = GoogleBigQuery.Database([BillingProject = "projeto"]){[Name = "projeto"]}[Data],
    Fonte = Value.NativeQuery(Projeto, Sql, null, [EnableFolding = false]),
    Tipado = Table.TransformColumnTypes(Fonte, {
        {"posicao", type date}, {"chassi", type text}, {"placa", type text},
        {"marca", type text}, {"modelo", type text}, {"loja", type text},
        {"dias", Int64.Type}, {"custo", Currency.Type}
    }),
    Limpo = Table.TransformColumns(Tipado, {
        {"placa", each Text.Upper(Text.Trim(_)), type text},
        {"marca", each Text.Upper(Text.Trim(_)), type text},
        {"loja", each Text.Upper(Text.Trim(_)), type text}
    }),
    MarcaPadrao = Table.ReplaceValue(Limpo, each [marca],
        each if List.Contains({"GM - CHEVROLET", "GM"}, [marca]) then "CHEVROLET"
             else if List.Contains({"VW - VOLKSWAGEN", "VW"}, [marca]) then "VOLKSWAGEN"
             else if [marca] = null then "NÃO INFORMADO"
             else [marca],
        Replacer.ReplaceValue, {"marca"}),
    Faixa = Table.AddColumn(MarcaPadrao, "faixa", each
        if [dias] <= 7 then "0-7"
        else if [dias] <= 15 then "8-15"
        else if [dias] <= 30 then "16-30"
        else if [dias] <= 60 then "31-60"
        else "60+", type text),
    Veiculo = Table.AddColumn(Faixa, "veiculo", each
        [marca] & " " & Text.Combine(List.FirstN(Text.Split([modelo], " "), 3), " "), type text)
in
    Veiculo
