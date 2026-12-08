// LaTeX for formlerne i begrebsordbogen (src/data/studie/begreber.json har dem kun som tekst).
// "f" er originalteksten fra Formelsamlingen. Ændres den i et nyt øjebliksbillede, stopper bygget
// (src/pages/begreber/[slug].astro), indtil LaTeX'en her er rettet til.
export const begrebTex: Record<string, { f: string; tex: string }> = {
  "loftehojde": {
    f: "Δp = ρ · g · H",
    tex: String.raw`\Delta p = \rho \cdot g \cdot H`,
  },
  "pumpekurve": {
    f: "H ≈ H_0 − a_p · q_V²",
    tex: String.raw`H \approx H_0 - a_{\mathrm{p}} \cdot q_{\mathrm{V}}^2`,
  },
  "anlaegskurve": {
    f: "H = H_st + k_a · q_V²",
    tex: String.raw`H = H_{\mathrm{st}} + k_{\mathrm{a}} \cdot q_{\mathrm{V}}^2`,
  },
  "driftspunkt": {
    f: "q_V = √((H_0 − H_st) / (a_p + k_a))",
    tex: String.raw`q_{\mathrm{V}} = \sqrt{\frac{H_0 - H_{\mathrm{st}}}{a_{\mathrm{p}} + k_{\mathrm{a}}}}`,
  },
  "BEP": {
    f: "r = q_V / q_BEP",
    tex: String.raw`r = \frac{q_{\mathrm{V}}}{q_{\mathrm{BEP}}}`,
  },
  "virkningsgrad": {
    f: "η = P_h / P   ·   η = η_h · η_v · η_m",
    tex: String.raw`\eta = \frac{P_{\mathrm{h}}}{P} \qquad \eta = \eta_{\mathrm{h}} \cdot \eta_{\mathrm{v}} \cdot \eta_{\mathrm{m}}`,
  },
  "pumpeeffekt": {
    f: "P_h = ρ · g · q_V · H   ·   P = P_h / η",
    tex: String.raw`P_{\mathrm{h}} = \rho \cdot g \cdot q_{\mathrm{V}} \cdot H \qquad P = \frac{P_{\mathrm{h}}}{\eta}`,
  },
  "tryktab": {
    f: "H_f = (λ · L / d + Σζ) · v² / (2 · g)",
    tex: String.raw`H_{\mathrm{f}} = \left(\lambda \cdot \frac{L}{d} + \Sigma \zeta\right) \cdot \frac{v^2}{2 \cdot g}`,
  },
  "zeta": {
    f: "H_f = ζ · v² / (2 · g)",
    tex: String.raw`H_{\mathrm{f}} = \zeta \cdot \frac{v^2}{2 \cdot g}`,
  },
  "statisk": {
    f: "H_st = H_geo + (p_2 − p_1) / (ρ · g)",
    tex: String.raw`H_{\mathrm{st}} = H_{\mathrm{geo}} + \frac{p_2 - p_1}{\rho \cdot g}`,
  },
  "NPSHa": {
    f: "NPSH_a = (p_a − p_v) / (ρ · g) + z_s − H_fs",
    tex: String.raw`\mathrm{NPSH}_{\mathrm{a}} = \frac{p_{\mathrm{a}} - p_{\mathrm{v}}}{\rho \cdot g} + z_{\mathrm{s}} - H_{\mathrm{fs}}`,
  },
  "NPSHr": {
    f: "M = NPSH_a − NPSH_r > 0 (med margin)",
    tex: String.raw`M = \mathrm{NPSH}_{\mathrm{a}} - \mathrm{NPSH}_{\mathrm{r}} > 0 \quad \text{(med margin)}`,
  },
  "seriepar": {
    f: "Serie: H = H_1 + H_2   ·   Parallel: q_V = q_1 + q_2",
    tex: String.raw`\text{Serie: } H = H_1 + H_2 \qquad \text{Parallel: } q_{\mathrm{V}} = q_1 + q_2`,
  },
  "drovling": {
    f: "P_tab = ρ · g · q_V · ΔH / η",
    tex: String.raw`P_{\mathrm{tab}} = \frac{\rho \cdot g \cdot q_{\mathrm{V}} \cdot \Delta H}{\eta}`,
  },
  "affinitet": {
    f: "q_2/q_1 = n_2/n_1   ·   H_2/H_1 = (n_2/n_1)²   ·   P_2/P_1 = (n_2/n_1)³",
    tex: String.raw`\frac{q_2}{q_1} = \frac{n_2}{n_1} \qquad \frac{H_2}{H_1} = \left(\frac{n_2}{n_1}\right)^2 \qquad \frac{P_2}{P_1} = \left(\frac{n_2}{n_1}\right)^3`,
  },
  "nq": {
    f: "n_q = n · √q_V / H^0,75",
    tex: String.raw`n_{\mathrm{q}} = \frac{n \cdot \sqrt{q_{\mathrm{V}}}}{H^{0{,}75}}`,
  },
  "mVs": {
    f: "p = ρ · g · h",
    tex: String.raw`p = \rho \cdot g \cdot h`,
  },
  "hyd-tryk": {
    f: "F = p · A · η   ·   v = q_V / A   ·   P = p · q_V",
    tex: String.raw`F = p \cdot A \cdot \eta \qquad v = \frac{q_{\mathrm{V}}}{A} \qquad P = p \cdot q_{\mathrm{V}}`,
  },
  "cylinder": {
    f: "Udskud: F = p · π · D² / 4 · η   ·   Indskud: F = p · π/4 · (D² − d²) · η",
    tex: String.raw`\text{Udskud: } F = p \cdot \frac{\pi \cdot D^2}{4} \cdot \eta \qquad \text{Indskud: } F = p \cdot \frac{\pi}{4} \cdot \left(D^2 - d^2\right) \cdot \eta`,
  },
  "arealforhold": {
    f: "φ = D² / (D² − d²)   ·   p_r = p_s · φ",
    tex: String.raw`\varphi = \frac{D^2}{D^2 - d^2} \qquad p_{\mathrm{r}} = p_{\mathrm{s}} \cdot \varphi`,
  },
  "difkobling": {
    f: "v = q_V / (π · d² / 4)",
    tex: String.raw`v = \frac{q_{\mathrm{V}}}{\pi \cdot d^2 / 4}`,
  },
  "hydpumpe": {
    f: "q_V = V_g · n · η_v   ·   P = q_V · p / η_t",
    tex: String.raw`q_{\mathrm{V}} = V_{\mathrm{g}} \cdot n \cdot \eta_{\mathrm{v}} \qquad P = \frac{q_{\mathrm{V}} \cdot p}{\eta_{\mathrm{t}}}`,
  },
  "hydvirk": {
    f: "η_t = η_v · η_hm   ·   η_v = q_V / (V_g · n)   ·   Φ = P · (1 − η_t)",
    tex: String.raw`\eta_{\mathrm{t}} = \eta_{\mathrm{v}} \cdot \eta_{\mathrm{hm}} \qquad \eta_{\mathrm{v}} = \frac{q_{\mathrm{V}}}{V_{\mathrm{g}} \cdot n} \qquad \Phi = P \cdot \left(1 - \eta_{\mathrm{t}}\right)`,
  },
  "hydmotor": {
    f: "M = V_g · Δp · η_hm / (2π)   ·   n = q_V · η_v / V_g",
    tex: String.raw`M = \frac{V_{\mathrm{g}} \cdot \Delta p \cdot \eta_{\mathrm{hm}}}{2\pi} \qquad n = \frac{q_{\mathrm{V}} \cdot \eta_{\mathrm{v}}}{V_{\mathrm{g}}}`,
  },
  "akkumulator": {
    f: "p_0 = f_p · p_1   ·   ΔV = V_0 · p_0 · (1/p_1 − 1/p_2)   (isoterm)",
    tex: String.raw`p_0 = f_{\mathrm{p}} \cdot p_1 \qquad \Delta V = V_0 \cdot p_0 \cdot \left(\frac{1}{p_1} - \frac{1}{p_2}\right) \quad \text{(isoterm)}`,
  },
  "renhed": {
    f: "β = N_f / N_e   ·   η_f = 1 − 1/β",
    tex: String.raw`\beta = \frac{N_{\mathrm{f}}}{N_{\mathrm{e}}} \qquad \eta_{\mathrm{f}} = 1 - \frac{1}{\beta}`,
  },
  "oliealdring": {
    f: "L = L_0 · 2^((T_0 − T) / 10)",
    tex: String.raw`L = L_0 \cdot 2^{(T_0 - T)/10}`,
  },
  "trykluftkval": {
    f: "x = 0,622 · p_s / (p − p_s)",
    tex: String.raw`x = 0{,}622 \cdot \frac{p_{\mathrm{s}}}{p - p_{\mathrm{s}}}`,
  },
  "normalliter": {
    f: "q_N = q_V · (p + p_a) / p_a",
    tex: String.raw`q_{\mathrm{N}} = q_{\mathrm{V}} \cdot \frac{p + p_{\mathrm{a}}}{p_{\mathrm{a}}}`,
  },
  "trykluftlaek": {
    f: "q_L = V · (p_1 − p_2) / (p_a · t)",
    tex: String.raw`q_{\mathrm{L}} = \frac{V \cdot \left(p_1 - p_2\right)}{p_{\mathrm{a}} \cdot t}`,
  },
  "trykforhold": {
    f: "π = p_2 / p_1   ·   p_m = √(p_1 · p_2)",
    tex: String.raw`\pi = \frac{p_2}{p_1} \qquad p_{\mathrm{m}} = \sqrt{p_1 \cdot p_2}`,
  },
  "ligevaegt": {
    f: "ΣF_x = 0   ·   ΣF_y = 0   ·   ΣM = 0",
    tex: String.raw`\Sigma F_x = 0 \qquad \Sigma F_y = 0 \qquad \Sigma M = 0`,
  },
  "reaktioner": {
    f: "R_A = F · b / L",
    tex: String.raw`R_{\mathrm{A}} = \frac{F \cdot b}{L}`,
  },
  "snitkraefter": {
    f: "M_b = F · L / 4  (punktlast midt)   ·   M_b = q · L² / 8  (jævn last)",
    tex: String.raw`M_{\mathrm{b}} = \frac{F \cdot L}{4} \quad \text{(punktlast midt)} \qquad M_{\mathrm{b}} = \frac{q \cdot L^2}{8} \quad \text{(jævn last)}`,
  },
  "spaending": {
    f: "σ = F / A   ·   τ = F / A",
    tex: String.raw`\sigma = \frac{F}{A} \qquad \tau = \frac{F}{A}`,
  },
  "hooke": {
    f: "ε = ΔL / L_0   ·   σ = E · ε   ·   ΔL = F · L / (E · A)",
    tex: String.raw`\varepsilon = \frac{\Delta L}{L_0} \qquad \sigma = E \cdot \varepsilon \qquad \Delta L = \frac{F \cdot L}{E \cdot A}`,
  },
  "flyde": {
    f: "σ_till = R_e / n",
    tex: String.raw`\sigma_{\mathrm{till}} = \frac{R_{\mathrm{e}}}{n}`,
  },
  "sikkerhed": {
    f: "n = R_e / σ   ·   σ ≤ f_y / γ_M0",
    tex: String.raw`n = \frac{R_{\mathrm{e}}}{\sigma} \qquad \sigma \le \frac{f_{\mathrm{y}}}{\gamma_{\mathrm{M0}}}`,
  },
  "boejning": {
    f: "σ_b = M_b / W   ·   W = I / e   ·   W_rekt = b · h² / 6",
    tex: String.raw`\sigma_{\mathrm{b}} = \frac{M_{\mathrm{b}}}{W} \qquad W = \frac{I}{e} \qquad W_{\mathrm{rekt}} = \frac{b \cdot h^2}{6}`,
  },
  "inerti": {
    f: "I_rekt = b · h³ / 12   ·   I = I_0 + A · a²",
    tex: String.raw`I_{\mathrm{rekt}} = \frac{b \cdot h^3}{12} \qquad I = I_0 + A \cdot a^2`,
  },
  "nedboejning": {
    f: "f = F · L³ / (48 · E · I)  (punktlast midt)   ·   f_till = L / n_f",
    tex: String.raw`f = \frac{F \cdot L^3}{48 \cdot E \cdot I} \quad \text{(punktlast midt)} \qquad f_{\mathrm{till}} = \frac{L}{n_{\mathrm{f}}}`,
  },
  "vridning": {
    f: "τ = M_v / W_p   ·   W_p = π · d³ / 16   ·   φ = M_v · L / (G · I_p)",
    tex: String.raw`\tau = \frac{M_{\mathrm{v}}}{W_{\mathrm{p}}} \qquad W_{\mathrm{p}} = \frac{\pi \cdot d^3}{16} \qquad \varphi = \frac{M_{\mathrm{v}} \cdot L}{G \cdot I_{\mathrm{p}}}`,
  },
  "vonmises": {
    f: "σ_e = √(σ² + 3 · τ²)",
    tex: String.raw`\sigma_{\mathrm{e}} = \sqrt{\sigma^2 + 3 \cdot \tau^2}`,
  },
  "knaek": {
    f: "F_k = π² · E · I / L_k²   ·   λ = L_k / √(I / A)",
    tex: String.raw`F_{\mathrm{k}} = \frac{\pi^2 \cdot E \cdot I}{L_{\mathrm{k}}^2} \qquad \lambda = \frac{L_{\mathrm{k}}}{\sqrt{I / A}}`,
  },
  "udmatning": {
    f: "σ_a = σ_D · k_o · k_s / (β_k · n)",
    tex: String.raw`\sigma_{\mathrm{a}} = \frac{\sigma_{\mathrm{D}} \cdot k_{\mathrm{o}} \cdot k_{\mathrm{s}}}{\beta_{\mathrm{k}} \cdot n}`,
  },
  "termsp": {
    f: "σ = E · α · ΔT",
    tex: String.raw`\sigma = E \cdot \alpha \cdot \Delta T`,
  },
  "traekproeve": {
    f: "A = (L_u − L_0) / L_0   ·   Z = (S_0 − S_u) / S_0",
    tex: String.raw`A = \frac{L_{\mathrm{u}} - L_0}{L_0} \qquad Z = \frac{S_0 - S_{\mathrm{u}}}{S_0}`,
  },
  "slagsejhed": {
    f: "KV = m · g · (h_1 − h_2)",
    tex: String.raw`\mathrm{KV} = m \cdot g \cdot \left(h_1 - h_2\right)`,
  },
  "haardhed": {
    f: "R_m ≈ 3,4 · HB  (stål)",
    tex: String.raw`R_{\mathrm{m}} \approx 3{,}4 \cdot \mathrm{HB} \quad \text{(stål)}`,
  },
  "cev": {
    f: "CEV = C + Mn/6 + (Cr + Mo + V)/5 + (Ni + Cu)/15",
    tex: String.raw`\mathrm{CEV} = \mathrm{C} + \frac{\mathrm{Mn}}{6} + \frac{\mathrm{Cr} + \mathrm{Mo} + \mathrm{V}}{5} + \frac{\mathrm{Ni} + \mathrm{Cu}}{15}`,
  },
  "korrosion": {
    f: "CR = Δm / (ρ · A · t)   ·   t_rest = (s − s_min) / CR",
    tex: String.raw`\mathrm{CR} = \frac{\Delta m}{\rho \cdot A \cdot t} \qquad t_{\mathrm{rest}} = \frac{s - s_{\mathrm{min}}}{\mathrm{CR}}`,
  },
  "katodisk": {
    f: "m = I · t / (C_a · u)",
    tex: String.raw`m = \frac{I \cdot t}{C_{\mathrm{a}} \cdot u}`,
  },
  "pf": {
    f: "T_i = PF / n",
    tex: String.raw`T_{\mathrm{i}} = \frac{\mathrm{PF}}{n}`,
  },
  "mtbf": {
    f: "MTBF = t_drift / n_f   ·   λ_f = 1 / MTBF",
    tex: String.raw`\mathrm{MTBF} = \frac{t_{\mathrm{drift}}}{n_{\mathrm{f}}} \qquad \lambda_{\mathrm{f}} = \frac{1}{\mathrm{MTBF}}`,
  },
  "mttr": {
    f: "MTTR = t_rep / n_f",
    tex: String.raw`\mathrm{MTTR} = \frac{t_{\mathrm{rep}}}{n_{\mathrm{f}}}`,
  },
  "tilgaengelighed": {
    f: "A = MTBF / (MTBF + MTTR)",
    tex: String.raw`A = \frac{\mathrm{MTBF}}{\mathrm{MTBF} + \mathrm{MTTR}}`,
  },
  "paalidelighed": {
    f: "R = e^(−t / MTBF)   ·   Serie: R = R_1 · R_2   ·   Parallel: R = 1 − (1 − R_1)(1 − R_2)",
    tex: String.raw`R = e^{-t / \mathrm{MTBF}} \qquad \text{Serie: } R = R_1 \cdot R_2 \qquad \text{Parallel: } R = 1 - \left(1 - R_1\right)\left(1 - R_2\right)`,
  },
  "oee": {
    f: "OEE = A · P · Q",
    tex: String.raw`\mathrm{OEE} = A \cdot P \cdot Q`,
  },
  "fmea": {
    f: "RPN = S · O · D   ·   R = S · K",
    tex: String.raw`\mathrm{RPN} = S \cdot O \cdot D \qquad R = S \cdot K`,
  },
  "nedetid": {
    f: "K = t · (k_p + k_r)",
    tex: String.raw`K = t \cdot \left(k_{\mathrm{p}} + k_{\mathrm{r}}\right)`,
  },
  "vibration": {
    f: "v_rms = v_p / √2   ·   v = 2π · f · s",
    tex: String.raw`v_{\mathrm{rms}} = \frac{v_{\mathrm{p}}}{\sqrt{2}} \qquad v = 2\pi \cdot f \cdot s`,
  },
  "frekvensanalyse": {
    f: "f_1 = n   ·   GMF = z · n   ·   BPF = z_s · n",
    tex: String.raw`f_1 = n \qquad \mathrm{GMF} = z \cdot n \qquad \mathrm{BPF} = z_{\mathrm{s}} \cdot n`,
  },
  "lejefrekvens": {
    f: "BPFO = N_b / 2 · n · (1 − d/D · cos α)   ·   BPFI = N_b / 2 · n · (1 + d/D · cos α)",
    tex: String.raw`\mathrm{BPFO} = \frac{N_{\mathrm{b}}}{2} \cdot n \cdot \left(1 - \frac{d}{D} \cdot \cos\alpha\right) \qquad \mathrm{BPFI} = \frac{N_{\mathrm{b}}}{2} \cdot n \cdot \left(1 + \frac{d}{D} \cdot \cos\alpha\right)`,
  },
  "crest": {
    f: "CF = a_peak / a_rms",
    tex: String.raw`\mathrm{CF} = \frac{a_{\mathrm{peak}}}{a_{\mathrm{rms}}}`,
  },
  "ubalance": {
    f: "F = m · r · ω²   ·   U = G · m · 1000 / ω",
    tex: String.raw`F = m \cdot r \cdot \omega^2 \qquad U = \frac{G \cdot m \cdot 1000}{\omega}`,
  },
  "resonans": {
    f: "f_n = 1/(2π) · √(k / m)",
    tex: String.raw`f_{\mathrm{n}} = \frac{1}{2\pi} \cdot \sqrt{\frac{k}{m}}`,
  },
  "termografi": {
    f: "ΔT_2 = ΔT_1 · (I_2 / I_1)²",
    tex: String.raw`\Delta T_2 = \Delta T_1 \cdot \left(\frac{I_2}{I_1}\right)^2`,
  },
  "ultralyd": {
    f: "s = c · t / 2",
    tex: String.raw`s = \frac{c \cdot t}{2}`,
  },
  "mekanisk": {
    f: "v_o = q_V / A  (overfladebelastning)",
    tex: String.raw`v_{\mathrm{o}} = \frac{q_{\mathrm{V}}}{A} \quad \text{(overfladebelastning)}`,
  },
  "aktivslam": {
    f: "OC = a · B_BOD + b · B_N",
    tex: String.raw`\mathrm{OC} = a \cdot B_{\mathrm{BOD}} + b \cdot B_{\mathrm{N}}`,
  },
  "fosforfaeld": {
    f: "ṁ = q_V · c_d  (dosering)",
    tex: String.raw`\dot{m} = q_{\mathrm{V}} \cdot c_{\mathrm{d}} \quad \text{(dosering)}`,
  },
  "slamalder": {
    f: "θ = V · X / (q_ox · X_ox + q_ud · X_ud)",
    tex: String.raw`\theta = \frac{V \cdot X}{q_{\mathrm{ox}} \cdot X_{\mathrm{ox}} + q_{\mathrm{ud}} \cdot X_{\mathrm{ud}}}`,
  },
  "opholdstid": {
    f: "t_h = V / q_V",
    tex: String.raw`t_{\mathrm{h}} = \frac{V}{q_{\mathrm{V}}}`,
  },
  "pe": {
    f: "PE = B / B_pe",
    tex: String.raw`\mathrm{PE} = \frac{B}{B_{\mathrm{pe}}}`,
  },
  "rensegrad": {
    f: "η_r = (c_ind − c_ud) / c_ind",
    tex: String.raw`\eta_{\mathrm{r}} = \frac{c_{\mathrm{ind}} - c_{\mathrm{ud}}}{c_{\mathrm{ind}}}`,
  },
  "lydstoej": {
    f: "λ = c / f   (c ≈ 343 m/s i luft)",
    tex: String.raw`\lambda = \frac{c}{f} \quad \left(c \approx 343\ \mathrm{m/s}\ \text{i luft}\right)`,
  },
  "decibel": {
    f: "L_p = 20 · log(p / p_0)   ·   L_sum = 10 · log(Σ 10^(L_i / 10))",
    tex: String.raw`L_{\mathrm{p}} = 20 \cdot \log\frac{p}{p_0} \qquad L_{\mathrm{sum}} = 10 \cdot \log\left(\Sigma\, 10^{L_i / 10}\right)`,
  },
  "efterklang": {
    f: "T = 0,161 · V / A   (A = Σ α_i · S_i)",
    tex: String.raw`T = 0{,}161 \cdot \frac{V}{A} \quad \left(A = \Sigma\, \alpha_i \cdot S_i\right)`,
  },

  // El-installation
  "smeltetid": {
    f: "t_vs = I²t_s / I_p²",
    tex: String.raw`t_{\mathrm{vs}} = \frac{I^2 t_{\mathrm{s}}}{I_{\mathrm{p}}^2}`,
  },
  "virtueltid": {
    f: "t_v = I²t / I_p²",
    tex: String.raw`t_{\mathrm{v}} = \frac{I^2 t}{I_{\mathrm{p}}^2}`,
  },
  "brydetid": {
    f: "t_bryde = t_s + t_L",
    tex: String.raw`t_{\mathrm{bryde}} = t_{\mathrm{s}} + t_{\mathrm{L}}`,
  },
  "I2t": {
    f: "I²t = ∫ i² dt",
    tex: String.raw`I^2 t = \int i^2 \, \mathrm{d}t`,
  },
  "I2ts": {
    f: "I²t_s = I_k² · t_vs",
    tex: String.raw`I^2 t_{\mathrm{s}} = I_{\mathrm{k}}^2 \cdot t_{\mathrm{vs}}`,
  },
  "I2ta": {
    f: "I²t_a = I²t_s + I²t_L",
    tex: String.raw`I^2 t_{\mathrm{a}} = I^2 t_{\mathrm{s}} + I^2 t_{\mathrm{L}}`,
  },
  "I2tL": {
    f: "I²t_L = I²t_a − I²t_s(1 ms)",
    tex: String.raw`I^2 t_{\mathrm{L}} = I^2 t_{\mathrm{a}} - I^2 t_{\mathrm{s}}(1\ \mathrm{ms})`,
  },
  "I2": {
    f: "I_2 ≤ 1,45 · I_z",
    tex: String.raw`I_2 \le 1{,}45 \cdot I_{\mathrm{z}}`,
  },
  "Ia": {
    f: "Z_s · I_a ≤ U_0",
    tex: String.raw`Z_{\mathrm{s}} \cdot I_{\mathrm{a}} \le U_0`,
  },
  "Ik": {
    f: "I_k = c · U / (√3 · Z_k)",
    tex: String.raw`I_{\mathrm{k}} = \frac{c \cdot U}{\sqrt{3} \cdot Z_{\mathrm{k}}}`,
  },
  "stodstrom": {
    f: "i_s = κ · √2 · I_k",
    tex: String.raw`i_{\mathrm{s}} = \kappa \cdot \sqrt{2} \cdot I_{\mathrm{k}}`,
  },
  "kappa": {
    f: "κ = 1,02 + 0,98 · e^(−3R/X)",
    tex: String.raw`\kappa = 1{,}02 + 0{,}98 \cdot e^{-3R/X}`,
  },
  "Sk": {
    f: "S_k = √3 · U · I_k   ·   Z_net = c · U² / S_k",
    tex: String.raw`S_{\mathrm{k}} = \sqrt{3} \cdot U \cdot I_{\mathrm{k}} \qquad Z_{\mathrm{net}} = \frac{c \cdot U^2}{S_{\mathrm{k}}}`,
  },
  "uk": {
    f: "Z_T = u_k · U² / S_n",
    tex: String.raw`Z_{\mathrm{T}} = \frac{u_{\mathrm{k}} \cdot U^2}{S_{\mathrm{n}}}`,
  },
  "Zs": {
    f: "Z_s · I_a ≤ U_0",
    tex: String.raw`Z_{\mathrm{s}} \cdot I_{\mathrm{a}} \le U_0`,
  },
  "Ief": {
    f: "I_ef ≈ c · U_0 / Z_s  ≥  I_a",
    tex: String.raw`I_{\mathrm{ef}} \approx \frac{c \cdot U_0}{Z_{\mathrm{s}}} \ge I_{\mathrm{a}}`,
  },
  "TT": {
    f: "R_A · I_Δn ≤ 50 V",
    tex: String.raw`R_{\mathrm{A}} \cdot I_{\Delta\mathrm{n}} \le 50\ \mathrm{V}`,
  },
  "PE": {
    f: "S_PE = √(I²t) / k",
    tex: String.raw`S_{\mathrm{PE}} = \frac{\sqrt{I^2 t}}{k}`,
  },
  "RA": {
    f: "R_A · I_Δn ≤ 50 V",
    tex: String.raw`R_{\mathrm{A}} \cdot I_{\Delta\mathrm{n}} \le 50\ \mathrm{V}`,
  },
  "IB": {
    f: "Betingelse 1: I_B ≤ I_n ≤ I_z",
    tex: String.raw`\text{Betingelse 1: } I_{\mathrm{B}} \le I_{\mathrm{n}} \le I_{\mathrm{z}}`,
  },
  "Iz": {
    f: "I_z = I_z,tabel · k_t · k_s · …",
    tex: String.raw`I_{\mathrm{z}} = I_{\mathrm{z,tabel}} \cdot k_{\mathrm{t}} \cdot k_{\mathrm{s}} \cdots`,
  },
  "betingelser": {
    f: "I_B ≤ I_n ≤ I_z   og   I_2 ≤ 1,45 · I_z",
    tex: String.raw`I_{\mathrm{B}} \le I_{\mathrm{n}} \le I_{\mathrm{z}} \qquad I_2 \le 1{,}45 \cdot I_{\mathrm{z}}`,
  },
  "kS": {
    f: "I²t ≤ k² · S²   ·   t = (k · S / I)²",
    tex: String.raw`I^2 t \le k^2 \cdot S^2 \qquad t = \left(\frac{k \cdot S}{I}\right)^2`,
  },
  "spfald": {
    f: "ΔU = b · I · L · (ρ/S · cos φ + x · sin φ)",
    tex: String.raw`\Delta U = b \cdot I \cdot L \cdot \left(\frac{\rho}{S} \cos\varphi + x \sin\varphi\right)`,
  },
  "startstrom": {
    f: "I_start ≈ (5…8) · I_1/1",
    tex: String.raw`I_{\mathrm{start}} \approx (5 \ldots 8) \cdot I_{1/1}`,
  },
  "fuldlast": {
    f: "I_1/1 = P / (√3 · U · cos φ · η)",
    tex: String.raw`I_{1/1} = \frac{P}{\sqrt{3} \cdot U \cdot \cos\varphi \cdot \eta}`,
  },
  "ydstart": {
    f: "I_start,Y ≈ I_start,Δ / 3",
    tex: String.raw`I_{\mathrm{start,Y}} \approx \frac{I_{\mathrm{start},\Delta}}{3}`,
  },
  "cosphi": {
    f: "λ = P / S   ·   λ = cos φ (kun ved sinusformet strøm)",
    tex: String.raw`\lambda = \frac{P}{S} \qquad \lambda = \cos\varphi \ (\text{kun ved sinusformet strøm})`,
  },
  "effekt": {
    f: "S = √3 · U · I   ·   P = S · cos φ   ·   S² = P² + Q²",
    tex: String.raw`S = \sqrt{3} \cdot U \cdot I \qquad P = S \cdot \cos\varphi \qquad S^2 = P^2 + Q^2`,
  },
  "energitab": {
    f: "P_tab = 3 · I² · R   ·   E = P_tab · t",
    tex: String.raw`P_{\mathrm{tab}} = 3 \cdot I^2 \cdot R \qquad E = P_{\mathrm{tab}} \cdot t`,
  },
  "uR": {
    f: "u_R = P_k / S_n · 100 %   ·   R_T = u_R · U² / S_n",
    tex: String.raw`u_{\mathrm{R}} = \frac{P_{\mathrm{k}}}{S_{\mathrm{n}}} \cdot 100\,\% \qquad R_{\mathrm{T}} = \frac{u_{\mathrm{R}} \cdot U^2}{S_{\mathrm{n}}}`,
  },
  "resistivitet": {
    f: "R = ρ · L / S",
    tex: String.raw`R = \frac{\rho \cdot L}{S}`,
  },
  "parallel": {
    f: "I_z = n · I_z,1",
    tex: String.raw`I_{\mathrm{z}} = n \cdot I_{\mathrm{z},1}`,
  },
  "forstefejl": {
    f: "R_A · I_d ≤ 50 V",
    tex: String.raw`R_{\mathrm{A}} \cdot I_{\mathrm{d}} \le 50\ \mathrm{V}`,
  },
  "relae": {
    f: "t = TMS · 0,14 / ((I / I_s)^0,02 − 1)   (IEC normal invers)",
    tex: String.raw`t = \frac{\mathrm{TMS} \cdot 0{,}14}{(I / I_{\mathrm{s}})^{0{,}02} - 1} \quad \text{(IEC normal invers)}`,
  },
  "petersen": {
    f: "X_L = 1 / (3 · ω · C_0)   (fuld kompensering)",
    tex: String.raw`X_{\mathrm{L}} = \frac{1}{3 \cdot \omega \cdot C_0} \quad \text{(fuld kompensering)}`,
  },
  "EPR": {
    f: "U_E = I_E · Z_E",
    tex: String.raw`U_{\mathrm{E}} = I_{\mathrm{E}} \cdot Z_{\mathrm{E}}`,
  },
  "symkomp": {
    f: "I_k1 = √3 · c · U_n / |Z_1 + Z_2 + Z_0|",
    tex: String.raw`I_{\mathrm{k1}} = \frac{\sqrt{3} \cdot c \cdot U_{\mathrm{n}}}{|Z_1 + Z_2 + Z_0|}`,
  },
  "ghg": {
    f: "m_CO2 = E · f_e",
    tex: String.raw`m_{\mathrm{CO_2}} = E \cdot f_{\mathrm{e}}`,
  },
  "massebalance": {
    f: "Input = Output + Akkumulering",
    tex: String.raw`\text{Input} = \text{Output} + \text{Akkumulering}`,
  },
  "baseline": {
    f: "E = a · X + b   ·   e_n = E / N   ·   S = a · X + b − E_m",
    tex: String.raw`E = a \cdot X + b \qquad e_{\mathrm{n}} = \frac{E}{N} \qquad S = a \cdot X + b - E_{\mathrm{m}}`,
  },
  "cusum": {
    f: "C = C_forrige + (E_m − E_f)",
    tex: String.raw`C = C_{\mathrm{forrige}} + (E_{\mathrm{m}} - E_{\mathrm{f}})`,
  },
  "lca": {
    f: "I_tot = I_mat + I_prod + I_trans + I_brug + I_slut",
    tex: String.raw`I_{\mathrm{tot}} = I_{\mathrm{mat}} + I_{\mathrm{prod}} + I_{\mathrm{trans}} + I_{\mathrm{brug}} + I_{\mathrm{slut}}`,
  },
  "tbt": {
    f: "T = I / B",
    tex: String.raw`T = \frac{I}{B}`,
  },
  "npv": {
    f: "K_0 = K_n / (1 + r)^n   ·   NPV = B · (1 − (1 + r)^(−n)) / r − I",
    tex: String.raw`K_0 = \frac{K_n}{(1 + r)^n} \qquad \mathrm{NPV} = B \cdot \frac{1 - (1 + r)^{-n}}{r} - I`,
  },
  "irr": {
    f: "0 = B · (1 − (1 + r)^(−n)) / r − I",
    tex: String.raw`0 = B \cdot \frac{1 - (1 + r)^{-n}}{r} - I`,
  },
  "lcc": {
    f: "LCC = I + (E + V) · (1 − (1 + r)^(−n)) / r",
    tex: String.raw`\mathrm{LCC} = I + (E + V) \cdot \frac{1 - (1 + r)^{-n}}{r}`,
  },
  "afskrivning": {
    f: "A = (I − S) / n   ·   V_n = I · (1 − p)^n",
    tex: String.raw`A = \frac{I - S}{n} \qquad V_n = I \cdot (1 - p)^n`,
  },
  "db": {
    f: "DB = O − VO   ·   DG = DB / O   ·   x = FO / (p − vo)",
    tex: String.raw`\mathrm{DB} = O - \mathrm{VO} \qquad \mathrm{DG} = \frac{\mathrm{DB}}{O} \qquad x = \frac{\mathrm{FO}}{p - \mathrm{vo}}`,
  },
  "problemformulering": {
    f: "Hvordan kan [aktør] øge/reducere [størrelse] …?",
    tex: String.raw`\text{Hvordan kan [aktør] øge/reducere [størrelse] …?}`,
  },
  "en-power": {
    f: "P = ½ · ρ · A · v³ · C_p",
    tex: String.raw`P = \frac{1}{2} \cdot \rho \cdot A \cdot v^3 \cdot C_{\mathrm{p}}`,
  },
  "en-capfactor": {
    f: "LF = E / (P_max · t)",
    tex: String.raw`\mathrm{LF} = \frac{E}{P_{\max} \cdot t}`,
  },
  "en-pv": {
    f: "E = A · G · η · PR",
    tex: String.raw`E = A \cdot G \cdot \eta \cdot \mathrm{PR}`,
  },
  "en-battery": {
    f: "E = C · U · DoD",
    tex: String.raw`E = C \cdot U \cdot \mathrm{DoD}`,
  },
  "abstryk": {
    f: "p_abs = p_o + p_atm",
    tex: String.raw`p_{\mathrm{abs}} = p_{\mathrm{o}} + p_{\mathrm{atm}}`,
  },
  "abstemp": {
    f: "T = t + 273,15",
    tex: String.raw`T = t + 273{,}15`,
  },
  "specvol": {
    f: "v = V / m = 1 / ρ",
    tex: String.raw`v = \frac{V}{m} = \frac{1}{\rho}`,
  },
  "indreenergi": {
    f: "Δu = c_v · ΔT",
    tex: String.raw`\Delta u = c_v \cdot \Delta T`,
  },
  "entalpi": {
    f: "h = u + p · v   ·   Φ = q_m · Δh",
    tex: String.raw`h = u + p \cdot v \qquad \Phi = q_m \cdot \Delta h`,
  },
  "entropi": {
    f: "ds = dq / T",
    tex: String.raw`\mathrm{d}s = \frac{\mathrm{d}q}{T}`,
  },
  "varmekap": {
    f: "Q = m · c · Δt   ·   c_p − c_v = R",
    tex: String.raw`Q = m \cdot c \cdot \Delta t \qquad c_p - c_v = R`,
  },
  "isentropeksp": {
    f: "κ = c_p / c_v",
    tex: String.raw`\kappa = \frac{c_p}{c_v}`,
  },
  "gaskonst": {
    f: "R = 8314 / M",
    tex: String.raw`R = \frac{8314}{M}`,
  },
  "idealgas": {
    f: "p · V = m · R · T",
    tex: String.raw`p \cdot V = m \cdot R \cdot T`,
  },
  "normkubik": {
    f: "V_n = V · (p / p_n) · (T_n / T)",
    tex: String.raw`V_{\mathrm{n}} = V \cdot \frac{p}{p_{\mathrm{n}}} \cdot \frac{T_{\mathrm{n}}}{T}`,
  },
  "isobar": {
    f: "q = Δh = c_p · ΔT",
    tex: String.raw`q = \Delta h = c_p \cdot \Delta T`,
  },
  "isokor": {
    f: "q = Δu = c_v · ΔT   ·   p_1 / T_1 = p_2 / T_2",
    tex: String.raw`q = \Delta u = c_v \cdot \Delta T \qquad \frac{p_1}{T_1} = \frac{p_2}{T_2}`,
  },
  "isoterm": {
    f: "p_1 · V_1 = p_2 · V_2",
    tex: String.raw`p_1 \cdot V_1 = p_2 \cdot V_2`,
  },
  "isentrop": {
    f: "p · V^κ = konstant   ·   T_2 / T_1 = (p_2 / p_1)^((κ − 1) / κ)",
    tex: String.raw`p \cdot V^{\kappa} = \mathrm{konstant} \qquad \frac{T_2}{T_1} = \left(\frac{p_2}{p_1}\right)^{\frac{\kappa - 1}{\kappa}}`,
  },
  "polytrop": {
    f: "p · V^n = konstant",
    tex: String.raw`p \cdot V^{n} = \mathrm{konstant}`,
  },
  "hs1": {
    f: "Q = ΔU + W   ·   q − w_t = Δh",
    tex: String.raw`Q = \Delta U + W \qquad q - w_{\mathrm{t}} = \Delta h`,
  },
  "varmebalance": {
    f: "Q_tilført = Q_nyttig + ΣQ_tab",
    tex: String.raw`Q_{\mathrm{tilført}} = Q_{\mathrm{nyttig}} + \sum Q_{\mathrm{tab}}`,
  },
  "kredsproces": {
    f: "η_t = W / Q_tilført = 1 − Q_afgivet / Q_tilført",
    tex: String.raw`\eta_{\mathrm{t}} = \frac{W}{Q_{\mathrm{tilført}}} = 1 - \frac{Q_{\mathrm{afgivet}}}{Q_{\mathrm{tilført}}}`,
  },
  "carnot": {
    f: "η_C = 1 − T_k / T_v",
    tex: String.raw`\eta_{\mathrm{C}} = 1 - \frac{T_{\mathrm{k}}}{T_{\mathrm{v}}}`,
  },
  "joule": {
    f: "η_t = 1 − 1 / π^((κ − 1) / κ)",
    tex: String.raw`\eta_{\mathrm{t}} = 1 - \frac{1}{\pi^{\frac{\kappa - 1}{\kappa}}}`,
  },
  "rankine": {
    f: "η_t = (w_T − w_P) / q_tilført",
    tex: String.raw`\eta_{\mathrm{t}} = \frac{w_{\mathrm{T}} - w_{\mathrm{P}}}{q_{\mathrm{tilført}}}`,
  },
  "vaaddamp": {
    f: "h = h' + x · r",
    tex: String.raw`h = h' + x \cdot r`,
  },
  "overhedet": {
    f: "h = h'' + c_p · (t − t_s)",
    tex: String.raw`h = h'' + c_p \cdot (t - t_{\mathrm{s}})`,
  },
  "vaeskevarme": {
    f: "h' ≈ c_p · t_s",
    tex: String.raw`h' \approx c_p \cdot t_{\mathrm{s}}`,
  },
  "fordampvarme": {
    f: "r = h'' − h'",
    tex: String.raw`r = h'' - h'`,
  },
  "overhedningsvarme": {
    f: "q_o = h − h''",
    tex: String.raw`q_{\mathrm{o}} = h - h''`,
  },
  "varmeledning": {
    f: "Φ = λ · A · Δt / δ",
    tex: String.raw`\Phi = \frac{\lambda \cdot A \cdot \Delta t}{\delta}`,
  },
  "konvektion": {
    f: "Φ = α · A · Δt",
    tex: String.raw`\Phi = \alpha \cdot A \cdot \Delta t`,
  },
  "straaling": {
    f: "Φ = ε · σ · A · (T_1⁴ − T_2⁴)",
    tex: String.raw`\Phi = \varepsilon \cdot \sigma \cdot A \cdot (T_1^4 - T_2^4)`,
  },
  "varmegennemgang": {
    f: "1 / U = 1 / α_1 + δ / λ + 1 / α_2",
    tex: String.raw`\frac{1}{U} = \frac{1}{\alpha_1} + \frac{\delta}{\lambda} + \frac{1}{\alpha_2}`,
  },
  "varmestroem": {
    f: "Φ = q_m · c_p · Δt",
    tex: String.raw`\Phi = q_m \cdot c_p \cdot \Delta t`,
  },
  "lmtd": {
    f: "Δt_m = (Δt_1 − Δt_2) / ln(Δt_1 / Δt_2)",
    tex: String.raw`\Delta t_{\mathrm{m}} = \frac{\Delta t_1 - \Delta t_2}{\ln(\Delta t_1 / \Delta t_2)}`,
  },
  "varmeveksler": {
    f: "Φ = U · A · Δt_m",
    tex: String.raw`\Phi = U \cdot A \cdot \Delta t_{\mathrm{m}}`,
  },
  "hedeflade": {
    f: "q = Φ / A",
    tex: String.raw`q = \frac{\Phi}{A}`,
  },
  "dampproduktion": {
    f: "Φ = ṁ_d · (h_d − h_f)",
    tex: String.raw`\Phi = \dot m_{\mathrm{d}} \cdot (h_{\mathrm{d}} - h_{\mathrm{f}})`,
  },
  "kedelvirk": {
    f: "η_k = ṁ_d · (h_d − h_f) / (ṁ_b · H_n)",
    tex: String.raw`\eta_{\mathrm{k}} = \frac{\dot m_{\mathrm{d}} \cdot (h_{\mathrm{d}} - h_{\mathrm{f}})}{\dot m_{\mathrm{b}} \cdot H_{\mathrm{n}}}`,
  },
  "roeggastab": {
    f: "q_r = f · (t_r − t_l) / CO₂",
    tex: String.raw`q_{\mathrm{r}} = f \cdot \frac{t_{\mathrm{r}} - t_{\mathrm{l}}}{\mathrm{CO_2}}`,
  },
  "kedelbelastning": {
    f: "x = Φ / Φ_n · 100 %",
    tex: String.raw`x = \frac{\Phi}{\Phi_{\mathrm{n}}} \cdot 100\,\%`,
  },
  "dyse": {
    f: "c = √(2 · Δh)",
    tex: String.raw`c = \sqrt{2 \cdot \Delta h}`,
  },
  "reaktionsgrad": {
    f: "r = Δh_løb / Δh_trin",
    tex: String.raw`r = \frac{\Delta h_{\mathrm{løb}}}{\Delta h_{\mathrm{trin}}}`,
  },
  "isenvirk": {
    f: "η_is = (h_1 − h_2) / (h_1 − h_2s)",
    tex: String.raw`\eta_{\mathrm{is}} = \frac{h_1 - h_2}{h_1 - h_{\mathrm{2s}}}`,
  },
  "indreeffekt": {
    f: "P_i = ṁ · Δh",
    tex: String.raw`P_{\mathrm{i}} = \dot m \cdot \Delta h`,
  },
  "kondtab": {
    f: "Φ_k = ṁ · (h_2 − h_3)",
    tex: String.raw`\Phi_{\mathrm{k}} = \dot m \cdot (h_2 - h_3)`,
  },
  "elvirk": {
    f: "η_el = P_el / Φ_b   ·   η_tot = (P_el + Φ_v) / Φ_b",
    tex: String.raw`\eta_{\mathrm{el}} = \frac{P_{\mathrm{el}}}{\Phi_{\mathrm{b}}} \qquad \eta_{\mathrm{tot}} = \frac{P_{\mathrm{el}} + \Phi_{\mathrm{v}}}{\Phi_{\mathrm{b}}}`,
  },
  "braendvaerdi": {
    f: "H_ø = H_n + r · m_v",
    tex: String.raw`H_{\mathrm{ø}} = H_{\mathrm{n}} + r \cdot m_{\mathrm{v}}`,
  },
  "stoekiometrisk": {
    f: "C + O₂ → CO₂   ·   2 H₂ + O₂ → 2 H₂O",
    tex: String.raw`\mathrm{C} + \mathrm{O_2} \rightarrow \mathrm{CO_2} \qquad 2\,\mathrm{H_2} + \mathrm{O_2} \rightarrow 2\,\mathrm{H_2O}`,
  },
  "luftmaengde": {
    f: "L = λ · L_min",
    tex: String.raw`L = \lambda \cdot L_{\mathrm{min}}`,
  },
  "luftoverskud": {
    f: "λ = L / L_min   ·   λ ≈ 21 / (21 − O₂)",
    tex: String.raw`\lambda = \frac{L}{L_{\mathrm{min}}} \qquad \lambda \approx \frac{21}{21 - \mathrm{O_2}}`,
  },
  "roeggasmaengde": {
    f: "m_r = 1 + λ · L_min − m_aske",
    tex: String.raw`m_{\mathrm{r}} = 1 + \lambda \cdot L_{\mathrm{min}} - m_{\mathrm{aske}}`,
  },
  "kompressionsforhold": {
    f: "ε = (V_s + V_c) / V_c",
    tex: String.raw`\varepsilon = \frac{V_{\mathrm{s}} + V_{\mathrm{c}}}{V_{\mathrm{c}}}`,
  },
  "slagvolumen": {
    f: "V_s = π / 4 · D² · s",
    tex: String.raw`V_{\mathrm{s}} = \frac{\pi}{4} \cdot D^2 \cdot s`,
  },
  "boring": {
    f: "c_m = 2 · s · n",
    tex: String.raw`c_{\mathrm{m}} = 2 \cdot s \cdot n`,
  },
  "pmi": {
    f: "W_i = p_mi · V_s",
    tex: String.raw`W_{\mathrm{i}} = p_{\mathrm{mi}} \cdot V_{\mathrm{s}}`,
  },
  "pme": {
    f: "P_e = p_me · V_s · z · n / k",
    tex: String.raw`P_{\mathrm{e}} = \frac{p_{\mathrm{me}} \cdot V_{\mathrm{s}} \cdot z \cdot n}{k}`,
  },
  "ptilf": {
    f: "P_tilf = ṁ_b · H_n",
    tex: String.raw`P_{\mathrm{tilf}} = \dot m_{\mathrm{b}} \cdot H_{\mathrm{n}}`,
  },
  "indydelse": {
    f: "P_i = p_mi · V_s · z · n / k",
    tex: String.raw`P_{\mathrm{i}} = \frac{p_{\mathrm{mi}} \cdot V_{\mathrm{s}} \cdot z \cdot n}{k}`,
  },
  "effydelse": {
    f: "P_e = M · ω = 2 · π · n · M",
    tex: String.raw`P_{\mathrm{e}} = M \cdot \omega = 2 \pi \cdot n \cdot M`,
  },
  "mektab": {
    f: "P_m = P_i − P_e",
    tex: String.raw`P_{\mathrm{m}} = P_{\mathrm{i}} - P_{\mathrm{e}}`,
  },
  "termvirk": {
    f: "η_t = P_i / P_tilf",
    tex: String.raw`\eta_{\mathrm{t}} = \frac{P_{\mathrm{i}}}{P_{\mathrm{tilf}}}`,
  },
  "mekvirk": {
    f: "η_m = P_e / P_i",
    tex: String.raw`\eta_{\mathrm{m}} = \frac{P_{\mathrm{e}}}{P_{\mathrm{i}}}`,
  },
  "oekvirk": {
    f: "η_ø = P_e / P_tilf = η_t · η_m",
    tex: String.raw`\eta_{\mathrm{ø}} = \frac{P_{\mathrm{e}}}{P_{\mathrm{tilf}}} = \eta_{\mathrm{t}} \cdot \eta_{\mathrm{m}}`,
  },
  "godhedsgrad": {
    f: "η_g = η_t / η_ideal",
    tex: String.raw`\eta_{\mathrm{g}} = \frac{\eta_{\mathrm{t}}}{\eta_{\mathrm{ideal}}}`,
  },
  "sfoc": {
    f: "b_e = ṁ_b / P_e   ·   η_ø = 3600 / (b_e · H_n)",
    tex: String.raw`b_{\mathrm{e}} = \frac{\dot m_{\mathrm{b}}}{P_{\mathrm{e}}} \qquad \eta_{\mathrm{ø}} = \frac{3600}{b_{\mathrm{e}} \cdot H_{\mathrm{n}}}`,
  },
  "tcvirk": {
    f: "η_TC = η_K · η_T · η_m",
    tex: String.raw`\eta_{\mathrm{TC}} = \eta_{\mathrm{K}} \cdot \eta_{\mathrm{T}} \cdot \eta_{\mathrm{m}}`,
  },
  "el-spaending": {
    f: "U = W / Q",
    tex: String.raw`U = \frac{W}{Q}`,
  },
  "el-stroem": {
    f: "I = Q / t",
    tex: String.raw`I = \frac{Q}{t}`,
  },
  "resistans": {
    f: "R = ρ · l / A",
    tex: String.raw`R = \frac{\rho \cdot l}{A}`,
  },
  "ohm": {
    f: "U = R · I",
    tex: String.raw`U = R \cdot I`,
  },
  "konduktans": {
    f: "G = 1 / R   ·   γ = 1 / ρ",
    tex: String.raw`G = \frac{1}{R} \qquad \gamma = \frac{1}{\rho}`,
  },
  "tempkoef": {
    f: "R_t = R_20 · (1 + α · (t − 20))",
    tex: String.raw`R_t = R_{20} \cdot \left(1 + \alpha \cdot (t - 20)\right)`,
  },
  "kirchhoff1": {
    f: "ΣI_ind = ΣI_ud",
    tex: String.raw`\sum I_{\mathrm{ind}} = \sum I_{\mathrm{ud}}`,
  },
  "kirchhoff2": {
    f: "ΣE = Σ(R · I)",
    tex: String.raw`\sum E = \sum (R \cdot I)`,
  },
  "seriepar-el": {
    f: "R_e = R_1 + R_2 + …   ·   1 / R_e = 1 / R_1 + 1 / R_2 + …",
    tex: String.raw`R_{\mathrm{e}} = R_1 + R_2 + \dots \qquad \frac{1}{R_{\mathrm{e}}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots`,
  },
  "erstatning": {
    f: "R_e = R_1 · R_2 / (R_1 + R_2)",
    tex: String.raw`R_{\mathrm{e}} = \frac{R_1 \cdot R_2}{R_1 + R_2}`,
  },
  "spaendingsdeler": {
    f: "U_2 = U · R_2 / (R_1 + R_2)",
    tex: String.raw`U_2 = U \cdot \frac{R_2}{R_1 + R_2}`,
  },
  "thevenin": {
    f: "I = E_th / (R_th + R_b)",
    tex: String.raw`I = \frac{E_{\mathrm{th}}}{R_{\mathrm{th}} + R_{\mathrm{b}}}`,
  },
  "emk": {
    f: "U = E − R_i · I",
    tex: String.raw`U = E - R_{\mathrm{i}} \cdot I`,
  },
  "el-effekt": {
    f: "P = U · I = R · I² = U² / R   ·   W = P · t",
    tex: String.raw`P = U \cdot I = R \cdot I^2 = \frac{U^2}{R} \qquad W = P \cdot t`,
  },
  "batteri": {
    f: "W = U · Q",
    tex: String.raw`W = U \cdot Q`,
  },
  "ladning": {
    f: "Q = I · t",
    tex: String.raw`Q = I \cdot t`,
  },
  "coulomb": {
    f: "F = Q_1 · Q_2 / (4 · π · ε · r²)",
    tex: String.raw`F = \frac{Q_1 \cdot Q_2}{4 \pi \cdot \varepsilon \cdot r^2}`,
  },
  "feltstyrke-el": {
    f: "E = U / d",
    tex: String.raw`E = \frac{U}{d}`,
  },
  "kapacitans": {
    f: "C = Q / U = ε · A / d",
    tex: String.raw`C = \frac{Q}{U} = \frac{\varepsilon \cdot A}{d}`,
  },
  "kondensator-el": {
    f: "W = ½ · C · U²",
    tex: String.raw`W = \tfrac{1}{2} \cdot C \cdot U^2`,
  },
  "permittivitet": {
    f: "ε = ε_0 · ε_r",
    tex: String.raw`\varepsilon = \varepsilon_0 \cdot \varepsilon_{\mathrm{r}}`,
  },
  "tidskonstant-el": {
    f: "τ = R · C   ·   τ = L / R",
    tex: String.raw`\tau = R \cdot C \qquad \tau = \frac{L}{R}`,
  },
  "flux": {
    f: "Φ = B · A",
    tex: String.raw`\Phi = B \cdot A`,
  },
  "fluxtaethed": {
    f: "B = Φ / A   ·   B = μ · H",
    tex: String.raw`B = \frac{\Phi}{A} \qquad B = \mu \cdot H`,
  },
  "feltstyrke-mag": {
    f: "H = N · I / l",
    tex: String.raw`H = \frac{N \cdot I}{l}`,
  },
  "permeabilitet": {
    f: "μ = μ_0 · μ_r",
    tex: String.raw`\mu = \mu_0 \cdot \mu_{\mathrm{r}}`,
  },
  "reluktans": {
    f: "R_m = l / (μ · A)   ·   Φ = F_m / R_m",
    tex: String.raw`R_{\mathrm{m}} = \frac{l}{\mu \cdot A} \qquad \Phi = \frac{F_{\mathrm{m}}}{R_{\mathrm{m}}}`,
  },
  "mmk": {
    f: "F_m = N · I",
    tex: String.raw`F_{\mathrm{m}} = N \cdot I`,
  },
  "induktion": {
    f: "e = −N · ΔΦ / Δt   ·   e = B · l · v",
    tex: String.raw`e = -N \cdot \frac{\Delta \Phi}{\Delta t} \qquad e = B \cdot l \cdot v`,
  },
  "induktans": {
    f: "e = −L · ΔI / Δt   ·   L = N² / R_m",
    tex: String.raw`e = -L \cdot \frac{\Delta I}{\Delta t} \qquad L = \frac{N^2}{R_{\mathrm{m}}}`,
  },
  "kraftleder": {
    f: "F = B · I · l",
    tex: String.raw`F = B \cdot I \cdot l`,
  },
  "sinusspaending": {
    f: "u = û · sin(ω · t)",
    tex: String.raw`u = \hat{u} \cdot \sin(\omega \cdot t)`,
  },
  "periode": {
    f: "f = 1 / T",
    tex: String.raw`f = \frac{1}{T}`,
  },
  "vinkelfrekvens": {
    f: "ω = 2 · π · f",
    tex: String.raw`\omega = 2 \pi \cdot f`,
  },
  "effektivvaerdi": {
    f: "U = û / √2",
    tex: String.raw`U = \frac{\hat{u}}{\sqrt{2}}`,
  },
  "middelvaerdi-ac": {
    f: "U_mid = 2 · û / π ≈ 0,637 · û",
    tex: String.raw`U_{\mathrm{mid}} = \frac{2 \cdot \hat{u}}{\pi} \approx 0{,}637 \cdot \hat{u}`,
  },
  "faseforskydning": {
    f: "φ = arctan(X / R)",
    tex: String.raw`\varphi = \arctan\left(\frac{X}{R}\right)`,
  },
  "reaktans": {
    f: "X_L = ω · L   ·   X_C = 1 / (ω · C)",
    tex: String.raw`X_{\mathrm{L}} = \omega \cdot L \qquad X_{\mathrm{C}} = \frac{1}{\omega \cdot C}`,
  },
  "impedans": {
    f: "Z = √(R² + X²)   ·   U = Z · I",
    tex: String.raw`Z = \sqrt{R^2 + X^2} \qquad U = Z \cdot I`,
  },
  "kompleks-ac": {
    f: "Z = R + j · X",
    tex: String.raw`\underline{Z} = R + \mathrm{j} \cdot X`,
  },
  "resonans-el": {
    f: "f_0 = 1 / (2 · π · √(L · C))",
    tex: String.raw`f_0 = \frac{1}{2 \pi \cdot \sqrt{L \cdot C}}`,
  },
  "effekttrekant": {
    f: "S² = P² + Q²   ·   P = S · cos φ",
    tex: String.raw`S^2 = P^2 + Q^2 \qquad P = S \cdot \cos\varphi`,
  },
  "fasekomp": {
    f: "Q_C = P · (tan φ_1 − tan φ_2)",
    tex: String.raw`Q_{\mathrm{C}} = P \cdot (\tan\varphi_1 - \tan\varphi_2)`,
  },
  "trefase": {
    f: "P = √3 · U · I · cos φ",
    tex: String.raw`P = \sqrt{3} \cdot U \cdot I \cdot \cos\varphi`,
  },
  "fasespaending": {
    f: "U = √3 · U_f",
    tex: String.raw`U = \sqrt{3} \cdot U_{\mathrm{f}}`,
  },
  "stjerne": {
    f: "I = I_f   ·   U = √3 · U_f",
    tex: String.raw`I = I_{\mathrm{f}} \qquad U = \sqrt{3} \cdot U_{\mathrm{f}}`,
  },
  "trekant": {
    f: "U = U_f   ·   I = √3 · I_f",
    tex: String.raw`U = U_{\mathrm{f}} \qquad I = \sqrt{3} \cdot I_{\mathrm{f}}`,
  },
  "shunt": {
    f: "R_s = R_i · I_m / (I − I_m)",
    tex: String.raw`R_{\mathrm{s}} = \frac{R_{\mathrm{i}} \cdot I_{\mathrm{m}}}{I - I_{\mathrm{m}}}`,
  },
  "transformer": {
    f: "U_1 / U_2 = N_1 / N_2",
    tex: String.raw`\frac{U_1}{U_2} = \frac{N_1}{N_2}`,
  },
  "omsaetning": {
    f: "n = U_1 / U_2 = N_1 / N_2 = I_2 / I_1",
    tex: String.raw`n = \frac{U_1}{U_2} = \frac{N_1}{N_2} = \frac{I_2}{I_1}`,
  },
  "tomgangsproeve": {
    f: "P_0 ≈ P_fe",
    tex: String.raw`P_0 \approx P_{\mathrm{fe}}`,
  },
  "kortslutningsproeve": {
    f: "P_Cu = P_k · (I / I_n)²",
    tex: String.raw`P_{\mathrm{Cu}} = P_{\mathrm{k}} \cdot \left(\frac{I}{I_{\mathrm{n}}}\right)^2`,
  },
  "spfald-trafo": {
    f: "ε ≈ u_R · cos φ + u_X · sin φ",
    tex: String.raw`\varepsilon \approx u_{\mathrm{R}} \cdot \cos\varphi + u_{\mathrm{X}} \cdot \sin\varphi`,
  },
  "koblingsciffer": {
    f: "φ = koblingsciffer · 30°",
    tex: String.raw`\varphi = \mathrm{koblingsciffer} \cdot 30^{\circ}`,
  },
  "drejefelt": {
    f: "n_s = 60 · f / p",
    tex: String.raw`n_{\mathrm{s}} = \frac{60 \cdot f}{p}`,
  },
  "synkronhast": {
    f: "n_s = 60 · f / p",
    tex: String.raw`n_{\mathrm{s}} = \frac{60 \cdot f}{p}`,
  },
  "slip": {
    f: "s = (n_s − n) / n_s",
    tex: String.raw`s = \frac{n_{\mathrm{s}} - n}{n_{\mathrm{s}}}`,
  },
  "momentkurve": {
    f: "M = P / ω   ·   M = 9550 · P / n (P i kW, n i min⁻¹)",
    tex: String.raw`M = \frac{P}{\omega} \qquad M = \frac{9550 \cdot P}{n} \ (P \text{ i kW},\ n \text{ i min}^{-1})`,
  },
  "motorvirk": {
    f: "η = P_2 / P_1   ·   P_1 = √3 · U · I · cos φ",
    tex: String.raw`\eta = \frac{P_2}{P_1} \qquad P_1 = \sqrt{3} \cdot U \cdot I \cdot \cos\varphi`,
  },
  "asynkrongen": {
    f: "s < 0",
    tex: String.raw`s < 0`,
  },
  "synkrongen": {
    f: "f = p · n / 60",
    tex: String.raw`f = \frac{p \cdot n}{60}`,
  },
  "synkronreaktans": {
    f: "E = U + j · X_s · I",
    tex: String.raw`\underline{E} = \underline{U} + \mathrm{j} \cdot X_{\mathrm{s}} \cdot \underline{I}`,
  },
  "polhjulsvinkel": {
    f: "P = 3 · U · E · sin δ / X_s",
    tex: String.raw`P = \frac{3 \cdot U \cdot E \cdot \sin\delta}{X_{\mathrm{s}}}`,
  },
  "modemk": {
    f: "U = E + R_a · I_a   ·   E = k · Φ · n",
    tex: String.raw`U = E + R_{\mathrm{a}} \cdot I_{\mathrm{a}} \qquad E = k \cdot \Phi \cdot n`,
  },
  "zener": {
    f: "R = (U − U_Z) / I",
    tex: String.raw`R = \frac{U - U_{\mathrm{Z}}}{I}`,
  },
  "bjt": {
    f: "I_C = β · I_B",
    tex: String.raw`I_{\mathrm{C}} = \beta \cdot I_{\mathrm{B}}`,
  },
  "ensretter": {
    f: "U_d = 0,9 · U (enfaset bro)   ·   U_d = 1,35 · U (trefaset bro)",
    tex: String.raw`U_{\mathrm{d}} = 0{,}9 \cdot U \ (\text{enfaset bro}) \qquad U_{\mathrm{d}} = 1{,}35 \cdot U \ (\text{trefaset bro})`,
  },
  "styret-ensretter": {
    f: "U_dα = U_d0 · cos α",
    tex: String.raw`U_{\mathrm{d}\alpha} = U_{\mathrm{d}0} \cdot \cos\alpha`,
  },
  "mellemkreds": {
    f: "U_DC ≈ √2 · U",
    tex: String.raw`U_{\mathrm{DC}} \approx \sqrt{2} \cdot U`,
  },
  "pwm": {
    f: "D = t_on / T",
    tex: String.raw`D = \frac{t_{\mathrm{on}}}{T}`,
  },
  "buck": {
    f: "U_ud = D · U_ind",
    tex: String.raw`U_{\mathrm{ud}} = D \cdot U_{\mathrm{ind}}`,
  },
  "boost": {
    f: "U_ud = U_ind / (1 − D)",
    tex: String.raw`U_{\mathrm{ud}} = \frac{U_{\mathrm{ind}}}{1 - D}`,
  },
  "frekvensomformer": {
    f: "n_s = 60 · f / p",
    tex: String.raw`n_{\mathrm{s}} = \frac{60 \cdot f}{p}`,
  },
  "uf-styring": {
    f: "U / f = konstant",
    tex: String.raw`\frac{U}{f} = \mathrm{konstant}`,
  },
  "harmoniske-el": {
    f: "f_h = h · f_1",
    tex: String.raw`f_h = h \cdot f_1`,
  },
  "thd": {
    f: "THD = √(U_2² + U_3² + …) / U_1 · 100 %",
    tex: String.raw`\mathrm{THD} = \frac{\sqrt{U_2^2 + U_3^2 + \dots}}{U_1} \cdot 100\,\%`,
  },
  "mppt": {
    f: "P_MPP = U_MPP · I_MPP",
    tex: String.raw`P_{\mathrm{MPP}} = U_{\mathrm{MPP}} \cdot I_{\mathrm{MPP}}`,
  },
  "solindstraaling": {
    f: "P = η · G · A",
    tex: String.raw`P = \eta \cdot G \cdot A`,
  },
  "droop": {
    f: "droop = (f_0 − f_fuld) / f_n · 100 %",
    tex: String.raw`\mathrm{droop} = \frac{f_0 - f_{\mathrm{fuld}}}{f_{\mathrm{n}}} \cdot 100\,\%`,
  },
  "skineffekt": {
    f: "δ = √(ρ / (π · f · μ))",
    tex: String.raw`\delta = \sqrt{\frac{\rho}{\pi \cdot f \cdot \mu}}`,
  },
  "ledning-rx": {
    f: "ΔU ≈ √3 · I · l · (R' · cos φ + X' · sin φ)",
    tex: String.raw`\Delta U \approx \sqrt{3} \cdot I \cdot l \cdot (R' \cdot \cos\varphi + X' \cdot \sin\varphi)`,
  },
  "redekam": {
    f: "ΔU = r · Σ(I_k · l_k)",
    tex: String.raw`\Delta U = r \cdot \sum (I_k \cdot l_k)`,
  },
  "tempkorr": {
    f: "R_θ = R_20 · (1 + α · (θ − 20))",
    tex: String.raw`R_{\theta} = R_{20} \cdot \left(1 + \alpha \cdot (\theta - 20)\right)`,
  },
  "standardsignal": {
    f: "I = 4 + 16 · (x − x_min) / (x_max − x_min)",
    tex: String.raw`I = 4 + 16 \cdot \frac{x - x_{\min}}{x_{\max} - x_{\min}}`,
  },
  "adda": {
    f: "opløsning = måleområde / 2ⁿ",
    tex: String.raw`\text{opløsning} = \frac{\text{måleområde}}{2^n}`,
  },
  "skalering": {
    f: "y = y_min + (x − x_min) / (x_max − x_min) · (y_max − y_min)",
    tex: String.raw`y = y_{\min} + \frac{x - x_{\min}}{x_{\max} - x_{\min}} \cdot (y_{\max} - y_{\min})`,
  },
  "boolesk": {
    f: "¬(A · B) = ¬A + ¬B   ·   ¬(A + B) = ¬A · ¬B",
    tex: String.raw`\overline{A \cdot B} = \overline{A} + \overline{B} \qquad \overline{A + B} = \overline{A} \cdot \overline{B}`,
  },
  "maaleomraade": {
    f: "span = x_max − x_min",
    tex: String.raw`\mathrm{span} = x_{\max} - x_{\min}`,
  },
  "pt100": {
    f: "R_t ≈ 100 · (1 + 0,00385 · t)",
    tex: String.raw`R_t \approx 100 \cdot (1 + 0{,}00385 \cdot t)`,
  },
  "flowmaaling": {
    f: "q = k · √Δp",
    tex: String.raw`q = k \cdot \sqrt{\Delta p}`,
  },
  "niveaumaaling": {
    f: "h = Δp / (ρ · g)",
    tex: String.raw`h = \frac{\Delta p}{\rho \cdot g}`,
  },
  "pv-sp": {
    f: "e = SP − PV",
    tex: String.raw`e = \mathrm{SP} - \mathrm{PV}`,
  },
  "p-reg": {
    f: "u = K_p · e + u_0",
    tex: String.raw`u = K_{\mathrm{p}} \cdot e + u_0`,
  },
  "xp": {
    f: "X_p = 100 % / K_p",
    tex: String.raw`X_{\mathrm{p}} = \frac{100\,\%}{K_{\mathrm{p}}}`,
  },
  "i-led": {
    f: "u = K_p · (e + (1 / T_i) · ∫e dt)",
    tex: String.raw`u = K_{\mathrm{p}} \cdot \left(e + \frac{1}{T_{\mathrm{i}}} \int e \, \mathrm{d}t\right)`,
  },
  "d-led": {
    f: "u_D = K_p · T_d · de / dt",
    tex: String.raw`u_{\mathrm{D}} = K_{\mathrm{p}} \cdot T_{\mathrm{d}} \cdot \frac{\mathrm{d}e}{\mathrm{d}t}`,
  },
  "pid": {
    f: "u = K_p · (e + (1 / T_i) · ∫e dt + T_d · de / dt)",
    tex: String.raw`u = K_{\mathrm{p}} \cdot \left(e + \frac{1}{T_{\mathrm{i}}} \int e \, \mathrm{d}t + T_{\mathrm{d}} \cdot \frac{\mathrm{d}e}{\mathrm{d}t}\right)`,
  },
  "tidskonstant": {
    f: "y = K · (1 − e^(−t / T))",
    tex: String.raw`y = K \cdot \left(1 - \mathrm{e}^{-t/T}\right)`,
  },
  "ziegler": {
    f: "PI: K_p = 0,45 · K_k, T_i = 0,83 · T_k   ·   PID: K_p = 0,6 · K_k, T_i = 0,5 · T_k, T_d = 0,125 · T_k",
    tex: String.raw`\text{PI: } K_{\mathrm{p}} = 0{,}45 \cdot K_{\mathrm{k}},\ T_{\mathrm{i}} = 0{,}83 \cdot T_{\mathrm{k}} \qquad \text{PID: } K_{\mathrm{p}} = 0{,}6 \cdot K_{\mathrm{k}},\ T_{\mathrm{i}} = 0{,}5 \cdot T_{\mathrm{k}},\ T_{\mathrm{d}} = 0{,}125 \cdot T_{\mathrm{k}}`,
  },
  "heilmann": {
    f: "T_d ≈ 0,25 · T_i",
    tex: String.raw`T_{\mathrm{d}} \approx 0{,}25 \cdot T_{\mathrm{i}}`,
  },
  "forholdsreg": {
    f: "q_2 = k · q_1",
    tex: String.raw`q_2 = k \cdot q_1`,
  },
  "ventilkar": {
    f: "a = Δp_ventil / (Δp_ventil + Δp_anlæg)",
    tex: String.raw`a = \frac{\Delta p_{\mathrm{ventil}}}{\Delta p_{\mathrm{ventil}} + \Delta p_{\mathrm{anlæg}}}`,
  },
  "kv": {
    f: "q = K_v · √(Δp / ρ_r)",
    tex: String.raw`q = K_{\mathrm{v}} \cdot \sqrt{\frac{\Delta p}{\rho_{\mathrm{r}}}}`,
  },
  "atomnr": {
    f: "A = Z + N",
    tex: String.raw`A = Z + N`,
  },
  "mol": {
    f: "n = N / N_A",
    tex: String.raw`n = \frac{N}{N_{\mathrm{A}}}`,
  },
  "molarmasse": {
    f: "n = m / M",
    tex: String.raw`n = \frac{m}{M}`,
  },
  "koncentration": {
    f: "c = n / V",
    tex: String.raw`c = \frac{n}{V}`,
  },
  "reaktionsskema": {
    f: "2 H₂ + O₂ → 2 H₂O",
    tex: String.raw`2\,\mathrm{H_2} + \mathrm{O_2} \rightarrow 2\,\mathrm{H_2O}`,
  },
  "ph": {
    f: "pH = −log[H₃O⁺]",
    tex: String.raw`\mathrm{pH} = -\log\left[\mathrm{H_3O^+}\right]`,
  },
  "neutralisation": {
    f: "H₃O⁺ + OH⁻ → 2 H₂O",
    tex: String.raw`\mathrm{H_3O^+} + \mathrm{OH^-} \rightarrow 2\,\mathrm{H_2O}`,
  },
  "alkaner": {
    f: "C_nH_(2n+2)   ·   C_nH_2n   ·   C_nH_(2n−2)",
    tex: String.raw`\mathrm{C}_n\mathrm{H}_{2n+2} \qquad \mathrm{C}_n\mathrm{H}_{2n} \qquad \mathrm{C}_n\mathrm{H}_{2n-2}`,
  },
  "forbraending-kemi": {
    f: "CH₄ + 2 O₂ → CO₂ + 2 H₂O",
    tex: String.raw`\mathrm{CH_4} + 2\,\mathrm{O_2} \rightarrow \mathrm{CO_2} + 2\,\mathrm{H_2O}`,
  },
  "newton": {
    f: "F = m · a",
    tex: String.raw`F = m \cdot a`,
  },
  "kraft": {
    f: "F = m · a",
    tex: String.raw`F = m \cdot a`,
  },
  "tyngde": {
    f: "G = m · g",
    tex: String.raw`G = m \cdot g`,
  },
  "hastighed": {
    f: "v = s / t   ·   a = Δv / Δt   ·   s = v_0 · t + ½ · a · t²",
    tex: String.raw`v = \frac{s}{t} \qquad a = \frac{\Delta v}{\Delta t} \qquad s = v_0 \cdot t + \tfrac{1}{2} \cdot a \cdot t^2`,
  },
  "impuls": {
    f: "p = m · v   ·   F · Δt = Δp",
    tex: String.raw`p = m \cdot v \qquad F \cdot \Delta t = \Delta p`,
  },
  "arbejde": {
    f: "W = F · s · cos θ",
    tex: String.raw`W = F \cdot s \cdot \cos\theta`,
  },
  "ekin-epot": {
    f: "E_kin = ½ · m · v²   ·   E_pot = m · g · h",
    tex: String.raw`E_{\mathrm{kin}} = \tfrac{1}{2} \cdot m \cdot v^2 \qquad E_{\mathrm{pot}} = m \cdot g \cdot h`,
  },
  "mek-effekt": {
    f: "P = W / t   ·   η = P_nyttig / P_tilført",
    tex: String.raw`P = \frac{W}{t} \qquad \eta = \frac{P_{\mathrm{nyttig}}}{P_{\mathrm{tilført}}}`,
  },
  "tyngdepunkt": {
    f: "x_T = Σ(m_i · x_i) / Σm_i",
    tex: String.raw`x_{\mathrm{T}} = \frac{\sum (m_i \cdot x_i)}{\sum m_i}`,
  },
  "friktion": {
    f: "F_f = μ · F_N",
    tex: String.raw`F_{\mathrm{f}} = \mu \cdot F_{\mathrm{N}}`,
  },
  "centripetal": {
    f: "F_c = m · v² / r = m · ω² · r",
    tex: String.raw`F_{\mathrm{c}} = \frac{m \cdot v^2}{r} = m \cdot \omega^2 \cdot r`,
  },
  "vinkelhast": {
    f: "ω = 2 · π · n / 60   ·   v = ω · r",
    tex: String.raw`\omega = \frac{2 \pi \cdot n}{60} \qquad v = \omega \cdot r`,
  },
  "massetraeghed": {
    f: "M = J · α   ·   E_rot = ½ · J · ω²",
    tex: String.raw`M = J \cdot \alpha \qquad E_{\mathrm{rot}} = \tfrac{1}{2} \cdot J \cdot \omega^2`,
  },
  "tryk": {
    f: "p = F / A   ·   p = ρ · g · h",
    tex: String.raw`p = \frac{F}{A} \qquad p = \rho \cdot g \cdot h`,
  },
  "opdrift": {
    f: "F_op = ρ_væske · g · V",
    tex: String.raw`F_{\mathrm{op}} = \rho_{\mathrm{væske}} \cdot g \cdot V`,
  },
  "densitet": {
    f: "ρ = m / V",
    tex: String.raw`\rho = \frac{m}{V}`,
  },
  "gaslove": {
    f: "p_1 · V_1 = p_2 · V_2   ·   V_1 / T_1 = V_2 / T_2",
    tex: String.raw`p_1 \cdot V_1 = p_2 \cdot V_2 \qquad \frac{V_1}{T_1} = \frac{V_2}{T_2}`,
  },
  "varmemaengde": {
    f: "Q = m · c · ΔT",
    tex: String.raw`Q = m \cdot c \cdot \Delta T`,
  },
  "blandingstemp": {
    f: "t_b = (m_1 · c_1 · t_1 + m_2 · c_2 · t_2) / (m_1 · c_1 + m_2 · c_2)",
    tex: String.raw`t_{\mathrm{b}} = \frac{m_1 c_1 t_1 + m_2 c_2 t_2}{m_1 c_1 + m_2 c_2}`,
  },
  "laengdeudv": {
    f: "ΔL = α · L_0 · ΔT",
    tex: String.raw`\Delta L = \alpha \cdot L_0 \cdot \Delta T`,
  },
  "maalefejl": {
    f: "fejl = målt værdi − sand værdi",
    tex: String.raw`\text{fejl} = \text{målt værdi} - \text{sand værdi}`,
  },
  "maaleusikkerhed": {
    f: "resultat = x ± U",
    tex: String.raw`\text{resultat} = x \pm U`,
  },
  "standardusikkerhed": {
    f: "u = s / √n   ·   u = a / √3",
    tex: String.raw`u = \frac{s}{\sqrt{n}} \qquad u = \frac{a}{\sqrt{3}}`,
  },
  "ekspanderet": {
    f: "U = k · u_c",
    tex: String.raw`U = k \cdot u_{\mathrm{c}}`,
  },
  "budget": {
    f: "u_c = √(u_1² + u_2² + …)",
    tex: String.raw`u_{\mathrm{c}} = \sqrt{u_1^2 + u_2^2 + \dots}`,
  },
  "middel-std": {
    f: "x̄ = Σx_i / n   ·   s = √(Σ(x_i − x̄)² / (n − 1))",
    tex: String.raw`\bar{x} = \frac{\sum x_i}{n} \qquad s = \sqrt{\frac{\sum (x_i - \bar{x})^2}{n - 1}}`,
  },
  "konfidens": {
    f: "x̄ ± k · s / √n",
    tex: String.raw`\bar{x} \pm k \cdot \frac{s}{\sqrt{n}}`,
  },
  "reftemp": {
    f: "ΔL = α · L · (t − 20)",
    tex: String.raw`\Delta L = \alpha \cdot L \cdot (t - 20)`,
  },
  "tolerance": {
    f: "T = øvre grænsemål − nedre grænsemål",
    tex: String.raw`T = \text{øvre grænsemål} - \text{nedre grænsemål}`,
  },
  "bernoulli": {
    f: "p_1 + ½ · ρ · v_1² + ρ · g · z_1 = p_2 + ½ · ρ · v_2² + ρ · g · z_2 + Δp_tab",
    tex: String.raw`p_1 + \tfrac{1}{2} \rho v_1^2 + \rho g z_1 = p_2 + \tfrac{1}{2} \rho v_2^2 + \rho g z_2 + \Delta p_{\mathrm{tab}}`,
  },
  "kontinuitet": {
    f: "q = A_1 · v_1 = A_2 · v_2",
    tex: String.raw`q = A_1 \cdot v_1 = A_2 \cdot v_2`,
  },
  "tryktyper": {
    f: "p_tot = p_stat + ½ · ρ · v²",
    tex: String.raw`p_{\mathrm{tot}} = p_{\mathrm{stat}} + \tfrac{1}{2} \cdot \rho \cdot v^2`,
  },
  "hastighedshoejde": {
    f: "h_v = v² / (2 · g)",
    tex: String.raw`h_{\mathrm{v}} = \frac{v^2}{2 \cdot g}`,
  },
  "geodaetisk": {
    f: "H_stat = H_geo + (p_2 − p_1) / (ρ · g)",
    tex: String.raw`H_{\mathrm{stat}} = H_{\mathrm{geo}} + \frac{p_2 - p_1}{\rho \cdot g}`,
  },
  "laminar": {
    f: "λ = 64 / Re (laminar)",
    tex: String.raw`\lambda = \frac{64}{\mathrm{Re}} \ (\text{laminar})`,
  },
  "reynolds": {
    f: "Re = v · d / ν",
    tex: String.raw`\mathrm{Re} = \frac{v \cdot d}{\nu}`,
  },
  "ruhed": {
    f: "k / d",
    tex: String.raw`\frac{k}{d}`,
  },
  "moody": {
    f: "λ = f(Re, k / d)",
    tex: String.raw`\lambda = f\left(\mathrm{Re},\ \frac{k}{d}\right)`,
  },
  "pumpehjul": {
    f: "H_th = u_2 · c_2u / g",
    tex: String.raw`H_{\mathrm{th}} = \frac{u_2 \cdot c_{2u}}{g}`,
  },
  "flertrin": {
    f: "H = antal trin · H_trin",
    tex: String.raw`H = \text{antal trin} \cdot H_{\mathrm{trin}}`,
  },
  "affinitetsparabel": {
    f: "H / q² = konstant",
    tex: String.raw`\frac{H}{q^2} = \mathrm{konstant}`,
  },
  "neddrejning": {
    f: "q_2 / q_1 ≈ D_2 / D_1   ·   H_2 / H_1 ≈ (D_2 / D_1)²",
    tex: String.raw`\frac{q_2}{q_1} \approx \frac{D_2}{D_1} \qquad \frac{H_2}{H_1} \approx \left(\frac{D_2}{D_1}\right)^2`,
  },
  "trykstoed": {
    f: "Δp = ρ · a · Δv",
    tex: String.raw`\Delta p = \rho \cdot a \cdot \Delta v`,
  },
  "pascal": {
    f: "p = F_1 / A_1 = F_2 / A_2",
    tex: String.raw`p = \frac{F_1}{A_1} = \frac{F_2}{A_2}`,
  },
  "hydrostattrans": {
    f: "n_m = V_p · n_p / V_m (uden tab)",
    tex: String.raw`n_{\mathrm{m}} = \frac{V_{\mathrm{p}} \cdot n_{\mathrm{p}}}{V_{\mathrm{m}}} \ (\text{uden tab})`,
  },
  "fortraengning": {
    f: "q = V_g · n · η_v",
    tex: String.raw`q = V_{\mathrm{g}} \cdot n \cdot \eta_{\mathrm{v}}`,
  },
  "stroemventil": {
    f: "q = k · A · √Δp",
    tex: String.raw`q = k \cdot A \cdot \sqrt{\Delta p}`,
  },
  "pneucyl": {
    f: "F = p · A · η",
    tex: String.raw`F = p \cdot A \cdot \eta`,
  },
  "kraftmoment": {
    f: "M = F · a",
    tex: String.raw`M = F \cdot a`,
  },
  "lastformer": {
    f: "Q = q · L",
    tex: String.raw`Q = q \cdot L`,
  },
  "bjaelketyper": {
    f: "M_max = F · L / 4 (punktlast midt)   ·   M_max = q · L² / 8 (jævn last)   ·   M_max = F · L (udkraget)",
    tex: String.raw`M_{\max} = \frac{F \cdot L}{4} \ (\text{punktlast midt}) \qquad M_{\max} = \frac{q \cdot L^2}{8} \ (\text{jævn last}) \qquad M_{\max} = F \cdot L \ (\text{udkraget})`,
  },
  "fladetryk": {
    f: "p = F / (d · l)",
    tex: String.raw`p = \frac{F}{d \cdot l}`,
  },
  "mttf": {
    f: "λ = 1 / MTTF   ·   R(t) = e^(−λ · t)",
    tex: String.raw`\lambda = \frac{1}{\mathrm{MTTF}} \qquad R(t) = \mathrm{e}^{-\lambda \cdot t}`,
  },
  "kritikalitet": {
    f: "risiko = sandsynlighed · konsekvens",
    tex: String.raw`\text{risiko} = \text{sandsynlighed} \cdot \text{konsekvens}`,
  },
  "vibstoerrelser": {
    f: "v = 2 · π · f · s   ·   a = 2 · π · f · v",
    tex: String.raw`v = 2 \pi \cdot f \cdot s \qquad a = 2 \pi \cdot f \cdot v`,
  },
  "indgreb": {
    f: "f_z = z · n / 60",
    tex: String.raw`f_z = \frac{z \cdot n}{60}`,
  },
  "restubalance": {
    f: "U_per = 1000 · G · m / ω",
    tex: String.raw`U_{\mathrm{per}} = \frac{1000 \cdot G \cdot m}{\omega}`,
  },
  "isolationsmaaling": {
    f: "R_iso = U / I_læk",
    tex: String.raw`R_{\mathrm{iso}} = \frac{U}{I_{\mathrm{læk}}}`,
  },
  "lydeffekt": {
    f: "L_W = 10 · log(W / W_0)",
    tex: String.raw`L_W = 10 \cdot \log\left(\frac{W}{W_0}\right)`,
  },
  "lydintensitet": {
    f: "I = W / (4 · π · r²)",
    tex: String.raw`I = \frac{W}{4 \pi \cdot r^2}`,
  },
  "dbaddition": {
    f: "L_tot = 10 · log(Σ 10^(L_i / 10))",
    tex: String.raw`L_{\mathrm{tot}} = 10 \cdot \log\left(\sum 10^{L_i/10}\right)`,
  },
  "afstandsdaemp": {
    f: "L_2 = L_1 − 20 · log(r_2 / r_1)",
    tex: String.raw`L_2 = L_1 - 20 \cdot \log\left(\frac{r_2}{r_1}\right)`,
  },
  "leq": {
    f: "L_EX,8h = L_Aeq,T + 10 · log(T / 8 h)",
    tex: String.raw`L_{\mathrm{EX,8h}} = L_{\mathrm{Aeq},T} + 10 \cdot \log\left(\frac{T}{8\ \mathrm{h}}\right)`,
  },
  "frifelt": {
    f: "L_p = L_W − 20 · log(r) − 11 (frit felt)   ·   L_p ≈ L_W + 10 · log(4 / A) (diffust felt)",
    tex: String.raw`L_p = L_W - 20 \cdot \log(r) - 11 \ (\text{frit felt}) \qquad L_p \approx L_W + 10 \cdot \log\left(\frac{4}{A}\right) \ (\text{diffust felt})`,
  },
  "absorption": {
    f: "A = Σ(α_i · S_i)",
    tex: String.raw`A = \sum (\alpha_i \cdot S_i)`,
  },
  "lysstroem": {
    f: "Φ = η · P",
    tex: String.raw`\Phi = \eta \cdot P`,
  },
  "lysstyrke": {
    f: "I = Φ / Ω",
    tex: String.raw`I = \frac{\Phi}{\Omega}`,
  },
  "belysningsstyrke": {
    f: "E = Φ / A   ·   E = I · cos θ / r²",
    tex: String.raw`E = \frac{\Phi}{A} \qquad E = \frac{I \cdot \cos\theta}{r^2}`,
  },
  "lysudbytte": {
    f: "η = Φ / P",
    tex: String.raw`\eta = \frac{\Phi}{P}`,
  },
  "belastningsoversigt": {
    f: "P_maks = Σ(P_i · k_s)",
    tex: String.raw`P_{\mathrm{maks}} = \sum (P_i \cdot k_{\mathrm{s}})`,
  },
  "broek": {
    f: "a / b + c / d = (a · d + b · c) / (b · d)   ·   a / b · c / d = (a · c) / (b · d)",
    tex: String.raw`\frac{a}{b} + \frac{c}{d} = \frac{a d + b c}{b d} \qquad \frac{a}{b} \cdot \frac{c}{d} = \frac{a c}{b d}`,
  },
  "potens": {
    f: "a^n · a^m = a^(n+m)   ·   (a^n)^m = a^(n·m)   ·   a^(−n) = 1 / a^n",
    tex: String.raw`a^n \cdot a^m = a^{n+m} \qquad (a^n)^m = a^{n \cdot m} \qquad a^{-n} = \frac{1}{a^n}`,
  },
  "roedder": {
    f: "ⁿ√a = a^(1/n)   ·   √(a · b) = √a · √b",
    tex: String.raw`\sqrt[n]{a} = a^{1/n} \qquad \sqrt{a \cdot b} = \sqrt{a} \cdot \sqrt{b}`,
  },
  "kvadratsaetning": {
    f: "(a + b)² = a² + b² + 2ab   ·   (a − b)² = a² + b² − 2ab   ·   (a + b)(a − b) = a² − b²",
    tex: String.raw`(a + b)^2 = a^2 + b^2 + 2ab \qquad (a - b)^2 = a^2 + b^2 - 2ab \qquad (a + b)(a - b) = a^2 - b^2`,
  },
  "andengrad": {
    f: "d = b² − 4 · a · c   ·   x = (−b ± √d) / (2 · a)",
    tex: String.raw`d = b^2 - 4ac \qquad x = \frac{-b \pm \sqrt{d}}{2a}`,
  },
  "proportional": {
    f: "y = k · x   ·   y = k / x",
    tex: String.raw`y = k \cdot x \qquad y = \frac{k}{x}`,
  },
  "linfunk": {
    f: "y = a · x + b   ·   a = (y_2 − y_1) / (x_2 − x_1)",
    tex: String.raw`y = a \cdot x + b \qquad a = \frac{y_2 - y_1}{x_2 - x_1}`,
  },
  "eksponential": {
    f: "y = b · a^x   ·   T_2 = log(2) / log(a)",
    tex: String.raw`y = b \cdot a^x \qquad T_2 = \frac{\log 2}{\log a}`,
  },
  "logaritme": {
    f: "log(a · b) = log(a) + log(b)   ·   log(a^n) = n · log(a)",
    tex: String.raw`\log(a \cdot b) = \log a + \log b \qquad \log(a^n) = n \cdot \log a`,
  },
  "pythagoras": {
    f: "a² + b² = c²",
    tex: String.raw`a^2 + b^2 = c^2`,
  },
  "trigfunk": {
    f: "sin(A) = a / c   ·   cos(A) = b / c   ·   tan(A) = a / b",
    tex: String.raw`\sin A = \frac{a}{c} \qquad \cos A = \frac{b}{c} \qquad \tan A = \frac{a}{b}`,
  },
  "enhedscirkel": {
    f: "sin²(v) + cos²(v) = 1",
    tex: String.raw`\sin^2 v + \cos^2 v = 1`,
  },
  "radian": {
    f: "v_rad = v_grader · π / 180",
    tex: String.raw`v_{\mathrm{rad}} = v_{\mathrm{grader}} \cdot \frac{\pi}{180}`,
  },
  "sinusrel": {
    f: "a / sin(A) = b / sin(B) = c / sin(C)",
    tex: String.raw`\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}`,
  },
  "cosinusrel": {
    f: "c² = a² + b² − 2 · a · b · cos(C)",
    tex: String.raw`c^2 = a^2 + b^2 - 2ab \cdot \cos C`,
  },
  "trekantareal": {
    f: "T = ½ · h · g   ·   T = ½ · a · b · sin(C)",
    tex: String.raw`T = \tfrac{1}{2} \cdot h \cdot g \qquad T = \tfrac{1}{2} \cdot a \cdot b \cdot \sin C`,
  },
  "vektorlaengde": {
    f: "|a| = √(a_x² + a_y²)   ·   tan(v) = a_y / a_x",
    tex: String.raw`|\vec{a}| = \sqrt{a_x^2 + a_y^2} \qquad \tan v = \frac{a_y}{a_x}`,
  },
  "komposant": {
    f: "F_x = F · cos(v)   ·   F_y = F · sin(v)",
    tex: String.raw`F_x = F \cdot \cos v \qquad F_y = F \cdot \sin v`,
  },
  "vektoradd": {
    f: "a + b = (a_x + b_x, a_y + b_y)",
    tex: String.raw`\vec{a} + \vec{b} = (a_x + b_x,\ a_y + b_y)`,
  },
  "skalarprodukt": {
    f: "a · b = a_x · b_x + a_y · b_y = |a| · |b| · cos(v)",
    tex: String.raw`\vec{a} \cdot \vec{b} = a_x b_x + a_y b_y = |\vec{a}| \cdot |\vec{b}| \cdot \cos v`,
  },
  "komplekstal": {
    f: "z = a + j · b   ·   j² = −1",
    tex: String.raw`z = a + \mathrm{j} \cdot b \qquad \mathrm{j}^2 = -1`,
  },
  "polaerform": {
    f: "r = √(a² + b²)   ·   φ = arctan(b / a)   ·   a = r · cos(φ), b = r · sin(φ)",
    tex: String.raw`r = \sqrt{a^2 + b^2} \qquad \varphi = \arctan\left(\frac{b}{a}\right) \qquad a = r \cos\varphi,\ b = r \sin\varphi`,
  },
  "polaerregning": {
    f: "z_1 · z_2 = r_1 · r_2 ∠(φ_1 + φ_2)   ·   z_1 / z_2 = (r_1 / r_2) ∠(φ_1 − φ_2)",
    tex: String.raw`z_1 \cdot z_2 = r_1 r_2 \angle (\varphi_1 + \varphi_2) \qquad \frac{z_1}{z_2} = \frac{r_1}{r_2} \angle (\varphi_1 - \varphi_2)`,
  },
  "konjugeret": {
    f: "z* = a − j · b   ·   S = U · I*",
    tex: String.raw`z^{*} = a - \mathrm{j} \cdot b \qquad \underline{S} = \underline{U} \cdot \underline{I}^{*}`,
  },
  "gwp": {
    f: "CO₂-ækvivalent = m · GWP",
    tex: String.raw`\mathrm{CO_2\text{-}ækv} = m \cdot \mathrm{GWP}`,
  },
  "overhedning-koel": {
    f: "Δt_oh = t_1 − t_0",
    tex: String.raw`\Delta t_{\mathrm{oh}} = t_1 - t_0`,
  },
  "underkoeling": {
    f: "Δt_uk = t_k − t_3",
    tex: String.raw`\Delta t_{\mathrm{uk}} = t_{\mathrm{k}} - t_3`,
  },
  "kuldeydelse": {
    f: "Q_0 = ṁ · (h_1 − h_4)",
    tex: String.raw`Q_0 = \dot{m} \cdot (h_1 - h_4)`,
  },
  "kompressoreffekt": {
    f: "P = ṁ · (h_2 − h_1)",
    tex: String.raw`P = \dot{m} \cdot (h_2 - h_1)`,
  },
  "kondydelse": {
    f: "Q_k = ṁ · (h_2 − h_3)   ·   Q_k = Q_0 + P",
    tex: String.raw`Q_{\mathrm{k}} = \dot{m} \cdot (h_2 - h_3) \qquad Q_{\mathrm{k}} = Q_0 + P`,
  },
  "cop": {
    f: "COP_K = Q_0 / P   ·   COP_V = Q_k / P = COP_K + 1",
    tex: String.raw`\mathrm{COP_K} = \frac{Q_0}{P} \qquad \mathrm{COP_V} = \frac{Q_{\mathrm{k}}}{P} = \mathrm{COP_K} + 1`,
  },
  "volvirk": {
    f: "ṁ = λ · V_s · n / v_1",
    tex: String.raw`\dot{m} = \lambda \cdot \frac{V_{\mathrm{s}} \cdot n}{v_1}`,
  },
  "varmepumpe": {
    f: "COP_V = Q_k / P",
    tex: String.raw`\mathrm{COP_V} = \frac{Q_{\mathrm{k}}}{P}`,
  },
  "koelebehov": {
    f: "Q_vare = m · c · Δt / τ",
    tex: String.raw`Q_{\mathrm{vare}} = \frac{m \cdot c \cdot \Delta t}{\tau}`,
  },
  "fugtigluft": {
    f: "p = p_luft + p_d",
    tex: String.raw`p = p_{\mathrm{luft}} + p_{\mathrm{d}}`,
  },
  "absfugt": {
    f: "x = 0,622 · p_d / (p − p_d)",
    tex: String.raw`x = 0{,}622 \cdot \frac{p_{\mathrm{d}}}{p - p_{\mathrm{d}}}`,
  },
  "relfugt": {
    f: "φ = p_d / p_d,mæt · 100 %",
    tex: String.raw`\varphi = \frac{p_{\mathrm{d}}}{p_{\mathrm{d,mæt}}} \cdot 100\,\%`,
  },
  "entalpi-luft": {
    f: "h = 1,006 · t + x · (2501 + 1,86 · t)",
    tex: String.raw`h = 1{,}006 \cdot t + x \cdot (2501 + 1{,}86 \cdot t)`,
  },
  "luftbehandling": {
    f: "Φ = ṁ · Δh   ·   x_b = (ṁ_1 · x_1 + ṁ_2 · x_2) / (ṁ_1 + ṁ_2)",
    tex: String.raw`\Phi = \dot{m} \cdot \Delta h \qquad x_{\mathrm{b}} = \frac{\dot{m}_1 x_1 + \dot{m}_2 x_2}{\dot{m}_1 + \dot{m}_2}`,
  },
  "luftskifte": {
    f: "n = q_v / V",
    tex: String.raw`n = \frac{q_v}{V}`,
  },
  "volumenstroem-vent": {
    f: "q_v = Φ / (ρ · c_p · Δt)   ·   q_v = S / (c_i − c_u)",
    tex: String.raw`q_v = \frac{\Phi}{\rho \cdot c_p \cdot \Delta t} \qquad q_v = \frac{S}{c_{\mathrm{i}} - c_{\mathrm{u}}}`,
  },
  "genvinding": {
    f: "η_t = (t_tilluft − t_ude) / (t_udsug − t_ude)",
    tex: String.raw`\eta_{\mathrm{t}} = \frac{t_{\mathrm{tilluft}} - t_{\mathrm{ude}}}{t_{\mathrm{udsug}} - t_{\mathrm{ude}}}`,
  },
  "ventilator": {
    f: "P = q_v · Δp / η",
    tex: String.raw`P = \frac{q_v \cdot \Delta p}{\eta}`,
  },
  "kanaltryktab": {
    f: "Δp = (λ · l / d + Σζ) · ½ · ρ · v²",
    tex: String.raw`\Delta p = \left(\lambda \cdot \frac{l}{d} + \sum \zeta\right) \cdot \tfrac{1}{2} \rho v^2`,
  },
  "sel": {
    f: "SEL = P / q_v",
    tex: String.raw`\mathrm{SEL} = \frac{P}{q_v}`,
  },
  "operativ": {
    f: "t_o ≈ (t_luft + t_stråling) / 2",
    tex: String.raw`t_{\mathrm{o}} \approx \frac{t_{\mathrm{luft}} + t_{\mathrm{stråling}}}{2}`,
  },
  "belastning-klima": {
    f: "Φ_trans = U · A · Δt",
    tex: String.raw`\Phi_{\mathrm{trans}} = U \cdot A \cdot \Delta t`,
  },
  "graddage": {
    f: "Q = Σ(U · A) · G · 24 h",
    tex: String.raw`Q = \sum (U \cdot A) \cdot G \cdot 24\ \mathrm{h}`,
  },
};
