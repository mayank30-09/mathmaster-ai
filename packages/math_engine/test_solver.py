import pytest
from packages.math_engine.solver import MathSolver

def test_solvers_suite():
    solver = MathSolver()

    # 1. Linear (1-var & 2-var)
    res_lin = solver.solve("3x - 6 = 9")
    assert res_lin["domain"] == "LINEAR"
    assert "5" in res_lin["final_answer"]

    # 2. Quadratic
    res_quad = solver.solve("x^2 - 5x + 6 = 0")
    assert res_quad["domain"] == "QUADRATIC"
    assert "x_1 = 3.0000" in res_quad["final_answer"]

    # 3. Derivative
    res_diff = solver.solve("d/dx (x^5)")
    assert res_diff["domain"] == "DERIVATIVE"
    assert "5" in res_diff["final_answer"]

    # 4. Polynomial
    res_poly = solver.solve("x^3 - 6x^2 + 11x - 6 = 0")
    assert res_poly["domain"] == "POLYNOMIAL"

    # 5. Definite Integral (no +C)
    res_def_int = solver.solve("int 0 to 2 3x^2 dx")
    assert res_def_int["domain"] == "DEFINITE_INTEGRAL"
    assert "8" in res_def_int["final_answer"]
    assert "+ C" not in res_def_int["final_answer"]

    # 6. Implicit Diff
    res_impl = solver.solve("implicit diff x^2 + y^2 = 25")
    assert res_impl["domain"] == "IMPLICIT_DIFF"

    # 7. Trigonometry
    res_trig = solver.solve("sin(30)")
    assert res_trig["domain"] == "TRIGONOMETRY"
    assert "0.5" in res_trig["final_answer"]

    # 8. Logarithmic
    res_log = solver.solve("log10(x) = 3")
    assert res_log["domain"] == "LOGARITHMIC"
    assert "1000" in res_log["final_answer"]
