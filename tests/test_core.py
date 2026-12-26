import math, tempfile, unittest
from pathlib import Path
from decimal import Decimal
from construction_toolkit.core import steel_weight, concrete_volume, voltage_drop, read_boq, totals
from construction_toolkit.export import export_xlsx

class Tests(unittest.TestCase):
    def test_chs(self):
        x=steel_weight("CHS",219,thickness_mm=8,length_m=6,count=2)
        self.assertAlmostEqual(x.area_mm2,math.pi*8*(219-8))
        self.assertAlmostEqual(x.total_kg,math.pi*8*211*0.00785*12)
    def test_rhs(self):
        self.assertAlmostEqual(steel_weight("RHS",100,50,5).kg_per_m,10.99)
    def test_plate(self):
        self.assertAlmostEqual(steel_weight("PLATE",300,thickness_mm=10,length_m=0.3).total_kg,7.065)
    def test_invalid(self):
        for value in [0,-1,float("nan"),float("inf")]:
            with self.assertRaises(ValueError):steel_weight("ROUND",value)
        with self.assertRaises(ValueError):steel_weight("CHS",100,thickness_mm=50)
    def test_concrete(self):
        self.assertAlmostEqual(concrete_volume(1,2,0.5,3,10)["order_m3"],3.3)
    def test_single_phase(self):
        x=voltage_drop(phases=1,voltage=230,current_a=20,length_m=100,resistance_ohm_km=2)
        self.assertAlmostEqual(x["drop_v"],8)
    def test_three_phase(self):
        x=voltage_drop(phases=3,voltage=400,current_a=100,length_m=100,resistance_ohm_km=0.2,corrected_ampacity_a=90)
        self.assertAlmostEqual(x["drop_v"],2*math.sqrt(3))
        self.assertFalse(x["ampacity_check"])
    def test_boq(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"input.csv"
            p.write_text("item,description,unit,quantity,unit_rate\n1,Steel,ton,2.5,8700\n2,Concrete,m3,1,400\n")
            items=read_boq(p); self.assertEqual(totals(items,15)["total"],Decimal("25472.50"))
            out=Path(d)/"quote.xlsx";export_xlsx(items,out,15)
            from openpyxl import load_workbook
            ws=load_workbook(out).active
            self.assertEqual(ws["F2"].value,"=ROUND(D2*E2,2)")
            self.assertEqual(ws["F4"].value,"=SUM(F2:F3)")
            self.assertEqual(ws["F6"].value,"=F4+F5")
    def test_bad_boq(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"input.csv"
            p.write_text("item,description,unit,quantity,unit_rate,amount\n1,Steel,ton,2,100,199\n")
            with self.assertRaisesRegex(ValueError,"amount mismatch"):read_boq(p)
    def test_duplicate(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"input.csv"
            p.write_text("item,description,unit,quantity,unit_rate\n1,Steel,ton,2,100\n1,Other,m,2,10\n")
            with self.assertRaisesRegex(ValueError,"duplicate item"):read_boq(p)

if __name__=="__main__": unittest.main()
