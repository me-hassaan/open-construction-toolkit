"""SI-unit calculations and BOQ validation. No design certification or vendor rates."""
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
import math
import csv
from pathlib import Path

CENT = Decimal("0.01")

def decimal(value, name, minimum=0):
    try:
        d = Decimal(str(value).strip())
    except (InvalidOperation, ValueError):
        raise ValueError(f"{name}: enter a valid number") from None
    if not d.is_finite() or d < minimum:
        raise ValueError(f"{name}: must be finite and >= {minimum}")
    return d

def positive(value, name):
    d = decimal(value, name)
    if d <= 0:
        raise ValueError(f"{name}: must be positive")
    return float(d)

def money(value):
    return value.quantize(CENT, rounding=ROUND_HALF_UP)

@dataclass(frozen=True)
class SteelResult:
    area_mm2: float
    kg_per_m: float
    total_kg: float

def steel_weight(shape, width_mm, height_mm=0, thickness_mm=0, length_m=1, count=1, density=7850):
    """Theoretical mass; RHS/SHS use sharp corners, not mill-section tables."""
    w = positive(width_mm, "width/diameter")
    l = positive(length_m, "length")
    n = positive(count, "count")
    rho = positive(density, "density")
    if not n.is_integer():
        raise ValueError("count must be an integer")
    s = shape.upper()
    if s == "CHS":
        t = positive(thickness_mm, "thickness")
        if 2*t >= w: raise ValueError("CHS thickness must be less than half diameter")
        area = math.pi/4*(w*w-(w-2*t)**2)
    elif s in ("RHS", "SHS"):
        h = w if s == "SHS" else positive(height_mm, "height")
        t = positive(thickness_mm, "thickness")
        if 2*t >= min(w,h): raise ValueError("wall thickness must be less than half the smaller side")
        area = w*h-(w-2*t)*(h-2*t)
    elif s == "PLATE":
        area = w*positive(thickness_mm, "thickness")
    elif s == "ROUND":
        area = math.pi/4*w*w
    elif s == "FLAT":
        area = w*positive(thickness_mm, "thickness")
    else:
        raise ValueError("shape must be CHS, RHS, SHS, PLATE, ROUND or FLAT")
    unit = area*1e-6*rho
    return SteelResult(area, unit, unit*l*n)

def concrete_volume(length_m, width_m, depth_m, count=1, waste_pct=0):
    n = positive(count, "count")
    if not n.is_integer(): raise ValueError("count must be an integer")
    net = positive(length_m,"length")*positive(width_m,"width")*positive(depth_m,"depth")*n
    return {"net_m3":net, "order_m3":net*(1+float(decimal(waste_pct,"waste"))/100)}

def voltage_drop(*, phases, voltage, current_a, length_m, resistance_ohm_km, reactance_ohm_km=0,
                 power_factor=1, corrected_ampacity_a=None):
    """Approximate AC steady-state drop, one-way route length; lagging power factor.
    Use resistance at operating temperature and actual cable/configuration data.
    This is not a cable size recommendation."""
    if phases not in (1,3): raise ValueError("phases must be 1 or 3")
    v=positive(voltage,"voltage")
    i=positive(current_a,"current")
    length=positive(length_m,"length")/1000
    r=float(decimal(resistance_ohm_km,"resistance"))
    x=float(decimal(reactance_ohm_km,"reactance"))
    pf=positive(power_factor,"power factor")
    if pf>1: raise ValueError("power factor cannot exceed 1")
    factor=2 if phases==1 else math.sqrt(3)
    drop=factor*i*length*(r*pf+x*math.sqrt(1-pf**2))
    ampacity=None if corrected_ampacity_a is None else positive(corrected_ampacity_a,"corrected ampacity")
    return {"drop_v":drop, "drop_pct":100*drop/v, "ampacity_check":None if ampacity is None else i<=ampacity}

@dataclass(frozen=True)
class BOQItem:
    item: str
    description: str
    unit: str
    quantity: Decimal
    unit_rate: Decimal
    @property
    def amount(self):
        return money(self.quantity*self.unit_rate)

REQUIRED=("item","description","unit","quantity","unit_rate")
def read_boq(path):
    items=[]; errors=[]; seen=set()
    with open(path,encoding="utf-8-sig",newline="") as f:
        rows=csv.DictReader(f)
        if not rows.fieldnames or any(k not in rows.fieldnames for k in REQUIRED):
            raise ValueError("CSV must contain: "+", ".join(REQUIRED))
        for line,row in enumerate(rows,2):
            try:
                if None in row: raise ValueError("unexpected extra columns")
                key=(row["item"] or "").strip()
                desc=(row["description"] or "").strip()
                unit=(row["unit"] or "").strip()
                if not key or not desc or not unit: raise ValueError("item, description and unit are required")
                if key in seen: raise ValueError(f"duplicate item {key}")
                q=decimal(row["quantity"],"quantity")
                rate=decimal(row["unit_rate"],"unit rate")
                if q==0: raise ValueError("quantity must be positive")
                item=BOQItem(key,desc,unit,q,rate)
                if row.get("amount") not in (None,""):
                    claimed=decimal(row["amount"],"amount")
                    if money(claimed)!=item.amount:
                        raise ValueError(f"amount mismatch: expected {item.amount}, got {claimed}")
                items.append(item);seen.add(key)
            except ValueError as exc:
                errors.append(f"Row {line}: {exc}")
    if errors: raise ValueError("\n".join(errors))
    if not items: raise ValueError("BOQ has no items")
    return items

def totals(items, tax_pct=0):
    tax=decimal(tax_pct,"tax rate")
    subtotal=sum((x.amount for x in items), Decimal(0))
    tax_amount=money(subtotal*tax/100)
    return {"subtotal":money(subtotal),"tax":tax_amount,"total":money(subtotal+tax_amount)}
