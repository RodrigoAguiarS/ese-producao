"""Contas de apoio do FACTS.md (física simples, sem modelo climático). Gera validation/fisica.json."""
import json, math, pathlib
H = 3600.0
P_hoje, P_novo = 24.0, 48.0                 # dia solar médio (h)
ano = 365.2422                               # dias solares atuais por ano tropical
T_sid_lua = 27.321661 * 24                   # mês sideral (h)
T_sin_lua = 29.530589 * 24                   # mês sinódico (h)
a_eq, b_pol = 6378.137, 6356.752             # km (WGS84)
def dia_lunar(P):                            # tempo até a Lua voltar ao mesmo meridiano (aprox. pelo dia solar)
    return 1.0 / (1.0 / P - 1.0 / T_sin_lua)
r = {}
r["dias_por_ano_48h"] = ano * P_hoje / P_novo
r["mes_sinodico_em_dias_48h"] = T_sin_lua / P_novo
r["dia_lunar_hoje_h"] = dia_lunar(P_hoje)
r["intervalo_preamares_hoje_h"] = dia_lunar(P_hoje) / 2
r["dia_lunar_48h_h"] = dia_lunar(P_novo)
r["intervalo_preamares_48h_h"] = dia_lunar(P_novo) / 2
r["coriolis_razao"] = P_hoje / P_novo
dif = a_eq - b_pol
r["diferenca_raio_eq_pol_hoje_km"] = dif
r["diferenca_raio_eq_pol_48h_km_equilibrio"] = dif * (P_hoje / P_novo) ** 2   # achatamento hidrostático ∝ ω²
w = 2 * math.pi / (P_hoje * H) * (1 + 1 / ano)                           # ~ω sideral
r["centrifuga_equador_hoje_ms2"] = w * w * a_eq * 1e3
r["centrifuga_equador_48h_ms2"] = (w / 2) ** 2 * a_eq * 1e3
taxa = 1.8e-3                                # s por século (Stephenson et al. 2016)
r["anos_ate_48h_no_ritmo_atual"] = (P_novo - P_hoje) * H / taxa * 100
out = pathlib.Path(__file__).resolve().parents[1] / "validation" / "fisica.json"
out.write_text(json.dumps(r, indent=2, ensure_ascii=False), encoding="utf-8")
print(json.dumps(r, indent=2, ensure_ascii=False))
