WITH base AS (
  SELECT
    dt_posicao,
    regional,
    loja,
    chassi,
    custo_aquisicao,
    DATE_DIFF(dt_posicao, dt_chegada, DAY) AS dias
  FROM posicao_estoque
  WHERE dt_posicao BETWEEN DATE_SUB(CURRENT_DATE(), INTERVAL 180 DAY) AND CURRENT_DATE()
    AND tipo = 'seminovo'
    AND situacao NOT IN ('Vendido', 'Faturado')
),
faixas AS (
  SELECT
    *,
    CASE
      WHEN dias <= 30 THEN '0 a 30'
      WHEN dias <= 60 THEN '31 a 60'
      WHEN dias <= 90 THEN '61 a 90'
      ELSE 'mais de 90'
    END AS faixa
  FROM base
),
por_dia AS (
  SELECT
    dt_posicao,
    regional,
    faixa,
    COUNT(*) AS carros,
    SUM(custo_aquisicao) AS custo
  FROM faixas
  GROUP BY dt_posicao, regional, faixa
)
SELECT
  *,
  SAFE_DIVIDE(carros, SUM(carros) OVER (PARTITION BY dt_posicao, regional)) AS participacao,
  carros - LAG(carros, 7) OVER (PARTITION BY regional, faixa ORDER BY dt_posicao) AS variacao_7d
FROM por_dia
ORDER BY dt_posicao DESC, regional, faixa
