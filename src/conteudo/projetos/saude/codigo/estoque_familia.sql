WITH posicao AS (
  SELECT
    chassi,
    familia,
    regional,
    loja,
    custo_aquisicao,
    DATE_DIFF(dt_posicao, dt_chegada, DAY) AS idade_dias
  FROM posicao_estoque
  WHERE dt_posicao = (SELECT MAX(dt_posicao) FROM posicao_estoque)
    AND tipo = 'seminovo'
    AND situacao NOT IN ('Vendido', 'Em trânsito', 'Bloqueado')
),
vendas_90 AS (
  SELECT
    familia,
    COUNT(*) AS vendas_90d,
    AVG(margem_venda) AS margem_media
  FROM vendas
  WHERE dt_venda >= DATE_SUB(CURRENT_DATE(), INTERVAL 90 DAY)
    AND tipo = 'seminovo'
    AND canal != 'repasse'
  GROUP BY familia
)
SELECT
  p.familia,
  COUNT(*) AS carros,
  SUM(p.custo_aquisicao) AS valor_em_estoque,
  AVG(p.idade_dias) AS dias_medios,
  COUNTIF(p.idade_dias > 60) AS carros_60,
  COALESCE(v.vendas_90d, 0) AS vendas_90d,
  v.margem_media,
  SAFE_DIVIDE(COUNT(*), COALESCE(v.vendas_90d, 0) / 90) AS dias_de_cobertura
FROM posicao AS p
LEFT JOIN vendas_90 AS v USING (familia)
GROUP BY p.familia, v.vendas_90d, v.margem_media
ORDER BY valor_em_estoque DESC
