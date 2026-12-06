// LaTeX for formlerne i begrebsordbogen (src/data/studie/begreber.json har dem kun som tekst).
// "f" er originalteksten fra Formelsamlingen. Ændres den i et nyt øjebliksbillede, stopper bygget
// (src/pages/begreber.astro), indtil LaTeX'en her er rettet til.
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
};
