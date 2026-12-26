import argparse, json, sys
from dataclasses import asdict
from .core import steel_weight, concrete_volume, voltage_drop, read_boq, totals
from .export import export_xlsx

def main(argv=None):
    p=argparse.ArgumentParser(description="Open Construction Toolkit (preliminary estimates)")
    sp=p.add_subparsers(dest="cmd",required=True)
    s=sp.add_parser("steel")
    s.add_argument("shape",choices=["CHS","RHS","SHS","PLATE","ROUND","FLAT"])
    s.add_argument("--width",type=float,required=True);s.add_argument("--height",type=float,default=0)
    s.add_argument("--thickness",type=float,default=0);s.add_argument("--length",type=float,required=True)
    s.add_argument("--count",type=int,default=1);s.add_argument("--density",type=float,default=7850)
    c=sp.add_parser("concrete")
    for k in ("length","width","depth"): c.add_argument("--"+k,type=float,required=True)
    c.add_argument("--count",type=int,default=1);c.add_argument("--waste",type=float,default=0)
    v=sp.add_parser("voltage-drop")
    v.add_argument("--phases",type=int,choices=[1,3],required=True)
    for k in ("voltage","current","length","resistance"): v.add_argument("--"+k,type=float,required=True)
    v.add_argument("--reactance",type=float,default=0);v.add_argument("--pf",type=float,default=1)
    v.add_argument("--ampacity",type=float)
    b=sp.add_parser("boq");b.add_argument("csv");b.add_argument("--tax",default="0")
    b.add_argument("--currency",default="SAR");b.add_argument("--xlsx")
    a=p.parse_args(argv)
    try:
        if a.cmd=="steel": out=asdict(steel_weight(a.shape,a.width,a.height,a.thickness,a.length,a.count,a.density))
        elif a.cmd=="concrete": out=concrete_volume(a.length,a.width,a.depth,a.count,a.waste)
        elif a.cmd=="voltage-drop": out=voltage_drop(phases=a.phases,voltage=a.voltage,current_a=a.current,length_m=a.length,resistance_ohm_km=a.resistance,reactance_ohm_km=a.reactance,power_factor=a.pf,corrected_ampacity_a=a.ampacity)
        else:
            items=read_boq(a.csv);out=totals(items,a.tax);out.update(items=len(items),currency=a.currency)
            if a.xlsx: export_xlsx(items,a.xlsx,a.tax,a.currency)
        print(json.dumps(out,indent=2,default=str))
        return 0
    except (ValueError,OSError,ImportError) as e:
        print(f"Error: {e}",file=sys.stderr);return 2
if __name__=="__main__": sys.exit(main())
