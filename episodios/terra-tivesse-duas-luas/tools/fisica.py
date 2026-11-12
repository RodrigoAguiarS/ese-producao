"""Números do cenário (premissa fictícia): segunda lua de massa lunar a 180 000 km.
Executar: python tools/fisica.py  -> imprime e grava validation/fisica.json"""
import json, math, pathlib
ME=5.9724e24; MM=7.346e22; RM=1737.4; A1=384400.0; A2=180000.0; RS=696000.0; AU=1.496e8
TS=27.3217; YEAR=365.256; SID=23.9345
mu=MM/ME
r={}
r['tide_ratio']=(A1/A2)**3
r['ang_moon_deg']=math.degrees(2*RM/A1); r['ang_new_deg']=math.degrees(2*RM/A2); r['ang_sun_deg']=math.degrees(2*RS/AU)
r['area_ratio']=(A1/A2)**2
r['T_new_d']=TS*(A2/A1)**1.5
r['syn_new_d']=1/(1/r['T_new_d']-1/YEAR)
r['period_ratio']=TS/r['T_new_d']
r['tidal_day_new_h']=1/(1/SID-1/(r['T_new_d']*24)); r['semi_new_h']=r['tidal_day_new_h']/2
r['tidal_day_moon_h']=1/(1/SID-1/(TS*24))
rh=((2*mu)/3)**(1/3)*(A1+A2)/2
r['mutual_hill_km']=rh; r['sep_in_rh']=(A1-A2)/rh; r['crit_rh']=2*math.sqrt(3)
r['a_res_3_1_km']=A1/3**(2/3)
r['recess_new_m_yr']=0.038*(A1/A2)**5.5  # mesma dissipação; escala da/dt ∝ m a^-11/2
r['myr_to_3_1']=(r['a_res_3_1_km']-A2)*1000/r['recess_new_m_yr']/1e6
r['torque_ratio']=(A1/A2)**6
r['umbra_len_km']=RM*AU/(RS-RM); r['umbra_r_at_moon_km']=RM*(1-(A1-A2)/r['umbra_len_km'])
r['hill_earth_km']=AU*(ME/(3*1.989e30))**(1/3); r['prograde_lim_km']=0.4895*r['hill_earth_km']
r['barycenter_new_km']=A2*MM/(ME+MM)
for k,v in r.items(): print(f'{k:22s} {v:,.4f}')
p=pathlib.Path(__file__).resolve().parents[1]/'validation'/'fisica.json'; p.parent.mkdir(exist_ok=True)
p.write_text(json.dumps(r,indent=1),encoding='utf-8')
