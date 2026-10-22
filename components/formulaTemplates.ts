export type FormulaSubject = "math" | "phys" | "chem" | "bio";
export type FormulaTemplate = { category: string; label: string; visual: string; latex: string; hint?: string };

const t = (category: string, label: string, visual: string, latex: string, hint?: string): FormulaTemplate => ({ category, label, visual, latex, hint });

export const FORMULA_TEMPLATES: Record<FormulaSubject, FormulaTemplate[]> = {
  math: [
    t("Cơ bản", "Phân số", "a⁄b", "\\frac{\\placeholder{a}}{\\placeholder{b}}"), t("Cơ bản", "Lũy thừa", "xⁿ", "\\placeholder{x}^{\\placeholder{n}}"),
    t("Cơ bản", "Chỉ số dưới", "xᵢ", "\\placeholder{x}_{\\placeholder{i}}"), t("Cơ bản", "Căn bậc hai", "√x", "\\sqrt{\\placeholder{x}}"),
    t("Cơ bản", "Căn bậc n", "ⁿ√x", "\\sqrt[\\placeholder{n}]{\\placeholder{x}}"), t("Cơ bản", "Giá trị tuyệt đối", "|x|", "\\left|\\placeholder{x}\\right|"),
    t("Đại số", "Hệ phương trình", "{ ax+by=c", "\\begin{cases}\\placeholder{ax+by=c}\\\\\\placeholder{dx+ey=f}\\end{cases}"), t("Đại số", "Bất phương trình", "f(x) ≥ 0", "\\placeholder{f(x)}\\ge0"),
    t("Đại số", "Logarit", "logₐx", "\\log_{\\placeholder{a}}\\placeholder{x}"), t("Đại số", "Tổ hợp", "Cₙᵏ", "C_{\\placeholder{n}}^{\\placeholder{k}}"),
    t("Giải tích", "Giới hạn", "lim f(x)", "\\lim_{x\\to\\placeholder{a}}\\placeholder{f(x)}"), t("Giải tích", "Đạo hàm", "f′(x)", "\\placeholder{f}'(x)"),
    t("Giải tích", "Tích phân", "∫ₐᵇ f(x)dx", "\\int_{\\placeholder{a}}^{\\placeholder{b}}\\placeholder{f(x)}\\,dx"), t("Giải tích", "Tổng", "Σ xᵢ", "\\sum_{i=1}^{n}\\placeholder{x_i}"),
    t("Lượng giác", "Sin", "sin x", "\\sin\\placeholder{x}"), t("Lượng giác", "Cos", "cos x", "\\cos\\placeholder{x}"), t("Lượng giác", "Tan", "tan x", "\\tan\\placeholder{x}"),
    t("Hình học", "Vectơ", "AB⃗", "\\overrightarrow{\\placeholder{AB}}"), t("Hình học", "Song song", "a ∥ b", "\\placeholder{a}\\parallel\\placeholder{b}"), t("Hình học", "Vuông góc", "a ⟂ b", "\\placeholder{a}\\perp\\placeholder{b}"),
    t("Ma trận", "Ma trận 2 × 2", "[a b; c d]", "\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}"), t("Ma trận", "Ma trận 3 × 3", "Ma trận 3 × 3", "\\begin{pmatrix}a&b&c\\\\d&e&f\\\\g&h&i\\end{pmatrix}"),
    t("Tập hợp", "Thuộc", "x ∈ A", "\\placeholder{x}\\in\\placeholder{A}"), t("Tập hợp", "Hợp / giao", "A ∪ B", "\\placeholder{A}\\cup\\placeholder{B}"),
    t("Xác suất", "Xác suất", "P(A)", "P(\\placeholder{A})"), t("Xác suất", "Có điều kiện", "P(A|B)", "P(\\placeholder{A}\\mid\\placeholder{B})"),
    t("Ký hiệu", "Vô cùng", "∞", "\\infty"), t("Ký hiệu", "Xấp xỉ", "≈", "\\approx"), t("Ký hiệu", "Suy ra", "⇒", "\\Rightarrow"),
  ],
  phys: [
    t("Cơ học", "Vận tốc", "v = s/t", "v=\\frac{s}{t}"), t("Cơ học", "Gia tốc", "a = Δv/Δt", "a=\\frac{\\Delta v}{\\Delta t}"), t("Cơ học", "Newton II", "F = ma", "\\vec{F}=m\\vec{a}"),
    t("Cơ học", "Động lượng", "p = mv", "\\vec{p}=m\\vec{v}"), t("Cơ học", "Động năng", "Wđ = ½mv²", "W_{đ}=\\frac12mv^2"), t("Cơ học", "Thế năng", "Wt = mgh", "W_t=mgh"), t("Cơ học", "Công", "A = Fs cos α", "A=Fs\\cos\\alpha"),
    t("Điện", "Định luật Ohm", "I = U/R", "I=\\frac{U}{R}"), t("Điện", "Công suất điện", "P = UI", "P=UI"), t("Điện", "Coulomb", "F = k|q₁q₂|/r²", "F=k\\frac{|q_1q_2|}{r^2}"), t("Điện", "Điện dung", "C = Q/U", "C=\\frac{Q}{U}"),
    t("Sóng – quang", "Tần số", "f = 1/T", "f=\\frac1T"), t("Sóng – quang", "Bước sóng", "λ = v/f", "\\lambda=\\frac vf"), t("Sóng – quang", "Khúc xạ", "n₁sin i = n₂sin r", "n_1\\sin i=n_2\\sin r"),
    t("Nhiệt – hạt nhân", "Nhiệt lượng", "Q = mcΔt", "Q=mc\\Delta t"), t("Nhiệt – hạt nhân", "Einstein", "E = mc²", "E=mc^2"),
    t("Đơn vị", "m/s", "m/s", "\\mathrm{m/s}"), t("Đơn vị", "m/s²", "m/s²", "\\mathrm{m/s^2}"), t("Đơn vị", "Newton", "N", "\\mathrm N"), t("Đơn vị", "Joule", "J", "\\mathrm J"), t("Đơn vị", "Ohm", "Ω", "\\Omega"),
  ],
  chem: [
    t("Phản ứng", "Một chiều", "A → B", "\\ce{A -> B}"), t("Phản ứng", "Thuận nghịch", "A ⇌ B", "\\ce{A <=> B}"), t("Phản ứng", "Nhiệt độ", "→ Δ", "\\ce{->[\\Delta]}"), t("Phản ứng", "Xúc tác", "→ xt", "\\ce{->[xt]}"),
    t("Trạng thái", "Chất rắn", "(s)", "\\ce{(s)}"), t("Trạng thái", "Chất lỏng", "(l)", "\\ce{(l)}"), t("Trạng thái", "Chất khí", "(g)", "\\ce{(g)}"), t("Trạng thái", "Dung dịch", "(aq)", "\\ce{(aq)}"),
    t("Ion", "Ion dương", "M²⁺", "\\ce{M^{2+}}"), t("Ion", "Ion âm", "X⁻", "\\ce{X^-}"), t("Ion", "Sunfat", "SO₄²⁻", "\\ce{SO4^{2-}}"), t("Ion", "Amoni", "NH₄⁺", "\\ce{NH4+}"),
    t("Tính toán", "Nồng độ mol", "CM = n/V", "C_M=\\frac nV"), t("Tính toán", "Số mol", "n = m/M", "n=\\frac mM"), t("Tính toán", "Hiệu suất", "H = tt/lt × 100%", "H=\\frac{m_{tt}}{m_{lt}}\\cdot100\\%"), t("Tính toán", "Khí lý tưởng", "pV = nRT", "pV=nRT"),
    t("Hữu cơ", "Liên kết đơn", "C–C", "\\ce{C-C}"), t("Hữu cơ", "Liên kết đôi", "C=C", "\\ce{C=C}"), t("Hữu cơ", "Liên kết ba", "C≡C", "\\ce{C#C}"),
  ],
  bio: [
    t("Di truyền", "Đồng hợp trội", "AA", "AA"), t("Di truyền", "Dị hợp", "Aa", "Aa"), t("Di truyền", "Phép lai", "P: AA × aa", "P:\\;AA\\times aa"), t("Di truyền", "Giao tử", "G: A, a", "G:\\;A,\\;a"), t("Di truyền", "Thế hệ con", "F₁", "F_1"),
    t("Phân tử", "DNA", "DNA", "\\mathrm{DNA}"), t("Phân tử", "RNA", "RNA", "\\mathrm{RNA}"), t("Phân tử", "ATP", "ATP", "\\mathrm{ATP}"), t("Phân tử", "NAD⁺", "NAD⁺", "\\mathrm{NAD}^{+}"),
    t("Sinh hóa", "Quang hợp", "6CO₂ + 6H₂O → đường + 6O₂", "\\ce{6CO2 + 6H2O -> C6H12O6 + 6O2}"), t("Sinh hóa", "Hô hấp", "đường + 6O₂ → 6CO₂ + 6H₂O", "\\ce{C6H12O6 + 6O2 -> 6CO2 + 6H2O}"),
    t("Quần thể", "Hardy–Weinberg", "p² + 2pq + q² = 1", "p^2+2pq+q^2=1"), t("Quần thể", "Tăng trưởng", "Nₜ = N₀eʳᵗ", "N_t=N_0e^{rt}"), t("Thống kê", "Tỉ lệ phần trăm", "a/b × 100%", "\\frac ab\\cdot100\\%"),
  ],
};
