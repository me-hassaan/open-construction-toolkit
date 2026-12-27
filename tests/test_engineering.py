"""Hand-computed SI examples for theoretical quantities, not design certification."""

import tempfile
import unittest
from decimal import Decimal
from pathlib import Path

from openpyxl import load_workbook

from construction_toolkit.core import (
    concrete_volume, read_boq, steel_weight, totals, voltage_drop,
)
from construction_toolkit.export import export_xlsx


class EngineeringChecks(unittest.TestCase):
    def test_section_areas_and_masses(self):
        # BIPM SI Brochure, 9th ed., Table 7 (milli). A square mm is
        # 10^-6 m². Use 8000 kg/m³ as a synthetic input to test overrides.
        # SHS = two 50x5 flanges and two 40x5 webs, sharp corners.
        # Round = 10 mm radius. Flat = 0.02 m x 0.005 m.
        cases = [
            ("SHS", 50, 5, 900, 7.2),
            ("ROUND", 20, 0, 314.159265359, 2.513274123),
            ("FLAT", 20, 5, 100, 0.8),
        ]
        for shape, width, wall, area, linear_mass in cases:
            with self.subTest(shape=shape):
                member = steel_weight(shape, width, thickness_mm=wall,
                                      length_m=2.5, count=4, density=8000)
                self.assertAlmostEqual(member.area_mm2, area)
                self.assertAlmostEqual(member.kg_per_m, linear_mass)
                self.assertAlmostEqual(member.total_kg, 10 * linear_mass)

    def test_concrete_net_and_waste(self):
        # Four 1.2 m square pads, 500 mm deep. Each takes 720 litres.
        pads = concrete_volume(1.2, 1.2, 0.5, count=4, waste_pct=5)
        self.assertAlmostEqual(pads["net_m3"], 2.88)
        self.assertAlmostEqual(pads["order_m3"], 3.024)
        with self.assertRaises(ValueError):
            concrete_volume(1, 1, 1, count=1.5)

    def test_lagging_voltage_drop(self):
        # Schneider Electric, Electrical Installation Guide, "Calculation
        # of voltage drop in steady load conditions". For a 250 m route
        # R=0.1 and X=0.05 ohm per conductor. A 3-4-5 triangle gives
        # in-phase and quadrature currents 16 A and 12 A. Projection
        # per conductor is 1.6 + 0.6 = 2.2 V. Use line-line V for 3φ.
        for phases, volts, drop, percent in [
            (1, 220, 4.4, 2.0),
            (3, 400, 3.810511777, 0.952627944),
        ]:
            with self.subTest(phases=phases):
                result = voltage_drop(
                    phases=phases, voltage=volts, current_a=20, length_m=250,
                    resistance_ohm_km=0.4, reactance_ohm_km=0.2,
                    power_factor=0.8, corrected_ampacity_a=20,
                )
                self.assertAlmostEqual(result["drop_v"], drop)
                self.assertAlmostEqual(result["drop_pct"], percent)
                self.assertIs(result["ampacity_check"], True)

    def test_quotation_rounding_and_literal_text(self):
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / "synthetic.csv"
            source.write_text(
                "item,description,unit,quantity,unit_rate,amount\n"
                "001,=1+1,m,0.5,2.01,1.01\n"
                "002,Test,m,0.5,2.01,1.01\n"
                "003,Test,ea,1,0.08,0.08\n",
                encoding="utf-8",
            )
            items = read_boq(source)
            # README half-up policy. 100.5 cents twice, plus 8 cents.
            # 210 cents at 5% produces 10.5 cents of tax.
            self.assertEqual(totals(items, 5), {
                "subtotal": Decimal("2.10"),
                "tax": Decimal("0.11"),
                "total": Decimal("2.21"),
            })
            output = Path(folder) / "synthetic.xlsx"
            export_xlsx(items, output, tax_pct=5, currency="USD")
            sheet = load_workbook(output)["Quotation"]
            self.assertEqual(sheet["F1"].value, "Amount (USD)")
            self.assertEqual(sheet["B2"].data_type, "s")
            self.assertEqual([cell.value for cell in sheet[2]], [
                "001", "=1+1", "m", 0.5, 2.01, "=ROUND(D2*E2,2)",
            ])
            self.assertEqual(sheet["E6"].value, 0.05)
            self.assertEqual(sheet["F3"].value, "=ROUND(D3*E3,2)")
            self.assertEqual(sheet["F4"].value, "=ROUND(D4*E4,2)")
            self.assertEqual(sheet["F5"].value, "=SUM(F2:F4)")
            self.assertEqual(sheet["F6"].value, "=ROUND(F5*E6,2)")
            self.assertEqual(sheet["F7"].value, "=F5+F6")
