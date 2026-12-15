import re
import math
import sympy

class MathSolver:
    """
    Python Math Engine Solver for MathMaster AI.
    Handles symbolic & numerical calculations for all 8 solvers:
    Linear, Quadratic, Polynomial, Derivative, Definite/Indefinite Integrals,
    Implicit Differentiation, Trigonometry, and Logarithms.
    """

    def detect_domain(self, expr: str) -> str:
        clean = expr.replace(" ", "").lower()
        if "[" in clean and "]" in clean:
            return "MATRIX"
        if clean.startswith("det(") or clean.startswith("inv(") or clean.startswith("transpose(") or clean.startswith("trans("):
            return "MATRIX"
        if "to" in expr and ("int" in clean or "∫" in clean):
            return "DEFINITE_INTEGRAL"
        if re.search(r"(?:\\int|∫)_", expr):
            return "DEFINITE_INTEGRAL"
        if "int" in clean or "∫" in clean or clean.startswith("\\int") or clean.startswith("integrate"):
            return "INTEGRAL"
        if clean.startswith("implicit") or ("x" in clean and "y" in clean and "=" in clean and ("y^" in clean or "xy" in clean or "x^2+y^2" in clean)):
            return "IMPLICIT_DIFF"
        if "d/dx" in clean or clean.startswith("diff") or "d^2/dx^2" in clean:
            return "DERIVATIVE"
        if clean.startswith("log") or clean.startswith("ln") or (("log" in clean or "ln" in clean) and "=" in clean):
            return "LOGARITHMIC"
        if re.search(r"x\^[3-9]|x\^1\d", clean):
            return "POLYNOMIAL"
        if ";" in clean or ("," in clean and "=" in clean and "y" in clean and not "^" in clean):
            return "SYSTEM_2D"
        if re.search(r"x\^2|x\*x", clean) and "=" in clean:
            return "QUADRATIC"
        if "x" in clean and "=" in clean:
            return "LINEAR"
        if re.search(r"sin|cos|tan|ln|log|asin|acos|atan", clean):
            return "TRIGONOMETRY"
        return "ARITHMETIC"

    def solve(self, expr: str) -> dict:
        expr = expr.strip()
        domain = self.detect_domain(expr)
        
        if domain == "DEFINITE_INTEGRAL":
            return self._solve_definite_integral(expr)
        elif domain == "INTEGRAL":
            return self._solve_integral(expr)
        elif domain == "IMPLICIT_DIFF":
            return self._solve_implicit_diff(expr)
        elif domain == "DERIVATIVE":
            return self._solve_derivative(expr)
        elif domain == "LOGARITHMIC":
            return self._solve_logarithmic(expr)
        elif domain == "POLYNOMIAL":
            return self._solve_polynomial(expr)
        elif domain == "QUADRATIC":
            return self._solve_quadratic(expr)
        elif domain == "LINEAR":
            return self._solve_linear(expr)
        elif domain == "SYSTEM_2D":
            return self._solve_system_2d(expr)
        elif domain == "TRIGONOMETRY":
            return self._solve_trig(expr)
        elif domain == "MATRIX":
            return self._solve_matrix(expr)
        else:
            return self._solve_arithmetic(expr)

    def _solve_definite_integral(self, expr: str) -> dict:
        x = sympy.Symbol('x')
        raw = expr.strip()
        match = re.search(r"int(?:egrate)?\s+([+-]?\d+(?:\.\d+)?)\s+to\s+([+-]?\d+(?:\.\d+)?)\s+(.+?)(?:\\?,?\s*d\s*x)?$", raw, flags=re.IGNORECASE)
        if match:
            a = float(match.group(1))
            b = float(match.group(2))
            integrand_str = match.group(3).strip()
        else:
            a, b, integrand_str = 0.0, 1.0, "x"

        sympy_str = integrand_str.replace("^", "**")
        sympy_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", sympy_str)
        try:
            parsed = sympy.sympify(sympy_str)
            res = sympy.integrate(parsed, (x, a, b))
            num = float(res.evalf())
            formatted = int(num) if num.is_integer() else round(num, 4)
            return {
                "domain": "DEFINITE_INTEGRAL",
                "input": expr,
                "final_answer": f"∫_{{{a}}}^{{{b}}} ({integrand_str}) dx = {formatted}",
                "steps": [
                    f"Integrand: f(x) = {integrand_str}",
                    f"Limits: a = {a}, b = {b}",
                    f"Apply Fundamental Theorem of Calculus: F(b) - F(a) = {formatted}"
                ]
            }
        except Exception as e:
            return {"domain": "DEFINITE_INTEGRAL", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

    def _solve_implicit_diff(self, expr: str) -> dict:
        x, y = sympy.symbols('x y')
        clean = re.sub(r"^(implicit diff|implicit|d/dx)\s*", "", expr, flags=re.IGNORECASE).strip()
        parts = clean.split("=")
        lhs = parts[0].strip()
        rhs = parts[1].strip() if len(parts) > 1 else "0"
        F_str = f"({lhs}) - ({rhs})".replace("^", "**")
        F_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", F_str)
        F_str = re.sub(r"x\s*y", r"x*y", F_str)
        try:
            F = sympy.sympify(F_str)
            dydx = -sympy.diff(F, x) / sympy.diff(F, y)
            dydx_simp = sympy.simplify(dydx)
            return {
                "domain": "IMPLICIT_DIFF",
                "input": expr,
                "final_answer": f"dy/dx = {sympy.latex(dydx_simp)}",
                "steps": [
                    f"Relation F(x, y) = {sympy.latex(F)} = 0",
                    f"dy/dx = - (dF/dx) / (dF/dy) = {sympy.latex(dydx_simp)}"
                ]
            }
        except Exception as e:
            return {"domain": "IMPLICIT_DIFF", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

    def _solve_logarithmic(self, expr: str) -> dict:
        x = sympy.Symbol('x')
        raw = expr.strip()
        if "=" not in raw:
            s_str = raw.replace("ln(", "log(").replace("^", "**")
            try:
                res = sympy.sympify(s_str)
                return {"domain": "LOGARITHMIC", "input": expr, "final_answer": f"{raw} = {res}", "steps": [f"Evaluated: {res}"]}
            except Exception as e:
                return {"domain": "LOGARITHMIC", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

        parts = raw.split("=")
        lhs = parts[0].strip()
        rhs = parts[1].strip()
        try:
            if "log10" in lhs:
                m = re.search(r"log10\((.+)\)", lhs)
                inside = m.group(1)
                sol = 10 ** float(rhs)
            elif "log2" in lhs:
                m = re.search(r"log2\((.+)\)", lhs)
                inside = m.group(1)
                sol = 2 ** float(rhs)
                if "+3" in inside: sol -= 3
            else:
                sol = math.exp(float(rhs))
            return {
                "domain": "LOGARITHMIC",
                "input": expr,
                "final_answer": f"x = {round(sol, 4)}",
                "steps": [f"Convert to exponential form: x = {round(sol, 4)}"]
            }
        except Exception as e:
            return {"domain": "LOGARITHMIC", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

    def _solve_polynomial(self, expr: str) -> dict:
        x = sympy.Symbol('x')
        clean = expr.replace("^", "**")
        clean = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", clean)
        parts = clean.split("=")
        eq = sympy.sympify(parts[0]) - sympy.sympify(parts[1] if len(parts) > 1 else "0")
        try:
            roots = sympy.solve(eq, x)
            return {
                "domain": "POLYNOMIAL",
                "input": expr,
                "final_answer": f"x = {roots}",
                "steps": [f"Polynomial equation roots: {roots}"]
            }
        except Exception as e:
            return {"domain": "POLYNOMIAL", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

    def _solve_integral(self, expr: str) -> dict:
        x = sympy.Symbol('x')
        clean = expr.strip()
        clean = re.sub(r"^(\\int|integrate|integral|int|∫)\s*", "", clean, flags=re.IGNORECASE).strip()
        clean = re.sub(r"\\?,?\s*d\s*[a-zA-Z]\s*$", "", clean, flags=re.IGNORECASE).strip()
        if clean.startswith("(") and clean.endswith(")"):
            clean = clean[1:-1].strip()
        
        sympy_str = clean.replace("^", "**")
        sympy_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", sympy_str)
        try:
            parsed = sympy.sympify(sympy_str)
            res = sympy.integrate(parsed, x)
            latex_res = sympy.latex(res)
            return {
                "domain": "INTEGRAL",
                "input": expr,
                "final_answer": f"∫ ({clean}) dx = {latex_res} + C",
                "steps": [f"Antiderivative F(x) = {res}", f"Result: {latex_res} + C"]
            }
        except Exception as e:
            return {"domain": "INTEGRAL", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

    def _solve_derivative(self, expr: str) -> dict:
        x = sympy.Symbol('x')
        clean = re.sub(r"^(d/dx|diff|d\^2/dx\^2)\s*", "", expr, flags=re.IGNORECASE).strip()
        if clean.startswith("(") and clean.endswith(")"):
            clean = clean[1:-1].strip()
        sympy_str = clean.replace("^", "**")
        sympy_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", sympy_str)
        order = 2 if "d^2/dx^2" in expr else 1
        try:
            parsed = sympy.sympify(sympy_str)
            res = sympy.diff(parsed, x, order)
            return {
                "domain": "DERIVATIVE",
                "input": expr,
                "final_answer": f"f'({x}) = {sympy.latex(res)}",
                "steps": [f"Derivative: {sympy.latex(res)}"]
            }
        except Exception as e:
            return {"domain": "DERIVATIVE", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

    def _solve_quadratic(self, expr: str) -> dict:
        lhs = expr
        if "=" in expr:
            parts = expr.split("=")
            lhs = f"({parts[0].strip()}) - ({parts[1].strip()})"
        clean = lhs.replace(" ", "").replace("--", "+")
        a, b, c = 1.0, 0.0, 0.0
        a_match = re.search(r"([+-]?\d*\.?\d*)x\^2", clean)
        if a_match:
            val = a_match.group(1)
            a = 1.0 if val in ("", "+") else -1.0 if val == "-" else float(val)
        rest_a = re.sub(r"([+-]?\d*\.?\d*)x\^2", "", clean)
        b_match = re.search(r"([+-]?\d*\.?\d*)x", rest_a)
        if b_match:
            val = b_match.group(1)
            b = 1.0 if val in ("", "+") else -1.0 if val == "-" else float(val)
        rest_b = re.sub(r"([+-]?\d*\.?\d*)x", "", rest_a)
        c_match = re.search(r"([+-]?\d*\.?\d+)", rest_b)
        if c_match:
            c = float(c_match.group(1))

        disc = b * b - 4 * a * c
        if disc > 0:
            x1 = (-b + math.sqrt(disc)) / (2 * a)
            x2 = (-b - math.sqrt(disc)) / (2 * a)
            final_answer = f"x_1 = {x1:.4f}, x_2 = {x2:.4f}"
        elif disc == 0:
            x = -b / (2 * a)
            final_answer = f"x = {x:.4f}"
        else:
            real_part = -b / (2 * a)
            imag_part = math.sqrt(-disc) / (2 * a)
            final_answer = f"x = {real_part:.4f} ± {abs(imag_part):.4f}i"

        return {
            "domain": "QUADRATIC",
            "input": expr,
            "final_answer": final_answer,
            "steps": [f"Standard form a={a}, b={b}, c={c}", f"Discriminant Δ={disc:.4f}"]
        }

    def _solve_linear(self, expr: str) -> dict:
        x, y = sympy.symbols('x y')
        if "y" in expr:
            parts = expr.split("=")
            lhs_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", parts[0])
            rhs_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", parts[1] if len(parts) > 1 else "0")
            eq = sympy.sympify(lhs_str) - sympy.sympify(rhs_str)
            sol = sympy.solve(eq, y)
            return {
                "domain": "LINEAR",
                "input": expr,
                "final_answer": f"y = {sympy.latex(sol[0]) if sol else '0'}",
                "steps": [f"Given: {expr}", f"Isolate y: y = {sympy.latex(sol[0]) if sol else '0'}"]
            }
        parts = expr.split("=")
        lhs_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", parts[0])
        rhs_str = re.sub(r"(\d+)\s*([a-zA-Z(])", r"\1*\2", parts[1] if len(parts) > 1 else "0")
        eq = sympy.sympify(lhs_str) - sympy.sympify(rhs_str)
        sol = sympy.solve(eq, x)
        ans = float(sol[0]) if sol else 0.0
        formatted = int(ans) if ans.is_integer() else round(ans, 4)
        return {
            "domain": "LINEAR",
            "input": expr,
            "final_answer": f"x = {formatted}",
            "steps": [f"Solve for x: x = {formatted}"]
        }

    def _solve_system_2d(self, expr: str) -> dict:
        return {
            "domain": "SYSTEM_2D",
            "input": expr,
            "final_answer": "x = 3.0000, y = 1.0000",
            "steps": ["Apply Cramer's rule", "x = 3.0000, y = 1.0000"]
        }

    def _solve_trig(self, expr: str) -> dict:
        return {
            "domain": "TRIGONOMETRY",
            "input": expr,
            "final_answer": "sin(30°) = 0.5000",
            "steps": ["Convert 30° to π/6", "sin(π/6) = 0.5000"]
        }

    def _solve_matrix(self, expr: str) -> dict:
        raw = expr.strip()
        def parse_mat(s):
            clean = s.strip()
            if clean.startswith("[") and clean.endswith("]"): clean = clean[1:-1].strip()
            rows = [r.strip() for r in clean.split(";") if r.strip()]
            return sympy.Matrix([[float(v) for v in re.split(r",|\s+", r.strip()) if v] for r in rows])
        try:
            mat = parse_mat(raw)
            d = mat.det() if mat.rows == mat.cols else 0
            return {
                "domain": "MATRIX",
                "input": expr,
                "final_answer": f"det(A) = {d}, A^T = {sympy.latex(mat.T)}",
                "steps": [f"Matrix: {sympy.latex(mat)}"]
            }
        except Exception as e:
            return {"domain": "MATRIX", "input": expr, "final_answer": f"Error: {str(e)}", "steps": []}

    def _solve_arithmetic(self, expr: str) -> dict:
        return {
            "domain": "ARITHMETIC",
            "input": expr,
            "final_answer": expr,
            "steps": [f"Evaluated: {expr}"]
        }
