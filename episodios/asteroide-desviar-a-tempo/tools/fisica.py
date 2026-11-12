"""Reproduz os números de FACTS.md §3–§6 (estimativa ilustrativa, não previsão de missão) → validation/fisica.json.
Regra simplificada (Lubin et al. 2016, eq. 8–10): desvio ≈ 3 · Δv · t ; Δv = β · m · v / M ; M ∝ D³."""
import math

from common import write

YEAR = 365.25 * 86400
dv_dimorphos = 2.70e-3            # m/s, Cheng et al. 2023 (medido)
R_earth = 6371.0e3
miss_safe = 2 * R_earth          # dois raios terrestres (Lubin et al. 2016, §5.1)
t10 = 10 * YEAR
d10 = 3 * dv_dimorphos * t10
years_single = miss_safe / (3 * dv_dimorphos) / YEAR
impacts_10y = miss_safe / d10
# coerência de ordem de grandeza: Δv de um impacto tipo DART num corpo isolado de 150 m (ρ 2400 kg/m³, β 3,61)
m, v, beta, rho, D = 579.4, 6144.9, 3.61, 2400., 151.
M = rho * math.pi * D ** 3 / 6
dv_iso = beta * m * v / M
out = {
    'dv_dimorphos_m_s': dv_dimorphos,
    'desvio_10_anos_km': round(d10 / 1e3, 1),
    'meta_dois_raios_km': round(miss_safe / 1e3, 1),
    'anos_para_meta_com_um_impacto': round(years_single, 1),
    'impactos_iguais_para_meta_em_10_anos': round(impacts_10y, 2),
    'fracao_do_diametro_coberta_em_10_anos': round(d10 / miss_safe, 3),
    'massa_corpo_150m_kg': float(f'{M:.3g}'),
    'dv_impacto_tipo_dart_corpo_isolado_m_s': round(dv_iso, 5),
    'fator_massa_10x_diametro': 10 ** 3,
    'fator_periodo_dimorphos': {'antes_h': 11.921, 'mudanca_min': -33.0},
    'beta_intervalo': [2.2, 4.9],
}
write('validation/fisica.json', out)
print(out)
