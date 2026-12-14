"""Records what real Pydantic does, for lib/pydanticSim.test.ts to hold the simulator to.

Run from the repo root with Pydantic installed: python lib/pydanticSim.fixture.py
"""

import json
from pathlib import Path
from typing import Literal, Optional

from pydantic import BaseModel, Field, ValidationError, VERSION


class Str(BaseModel):
    x: str


class Int(BaseModel):
    x: int


class Float(BaseModel):
    x: float


class Bool(BaseModel):
    x: bool


class Lit(BaseModel):
    x: Literal["low", "medium", "high"]


class LitOne(BaseModel):
    x: Literal["yes"]


class StrList(BaseModel):
    x: list[str]


class OptStr(BaseModel):
    x: Optional[str] = None


class OptLit(BaseModel):
    x: Optional[Literal["a", "b"]] = None


class OptInt(BaseModel):
    x: Optional[int] = None


class Ranged(BaseModel):
    x: int = Field(ge=1, le=10)


class RangedFloat(BaseModel):
    x: float = Field(ge=0, le=1.5)


class Patterned(BaseModel):
    x: str = Field(pattern=r"^A-\d{5}$")


class Two(BaseModel):
    category: Literal["billing", "shipping"]
    count: int
    note: Optional[str] = None


MODELS = [Str, Int, Float, Bool, Lit, LitOne, StrList, OptStr, OptLit, OptInt, Ranged, RangedFloat, Patterned]

VALUES = [
    '"abc"', '""', "3", "3.0", "3.5", "-2", "0", "1", "1.0", "0.0", "2", "5", "11", "1e3", "true", "false", "null",
    "[]", "{}", '["a"]', '["a", 2, true]', "[null]", '"3"', '"3.0"', '"3.00"', '" 3 "', '"+3"', '"-3"', '"03"',
    '"3_000"', '"3."', '".5"', '"3.5"', '"1e3"', '"abc1"', '"0x10"', '"1__0"', '"_1"', '"1_"', '"3,5"', '"\\t3\\n"',
    '"0"', '"1"', '"2"', '"yes"', '"YES"', '"no"', '"on"', '"off"', '"t"', '"f"', '"y"', '"n"', '"True"', '"FALSE"',
    '" true "', '"1.0"', '"A-10234"', '"A-102"', '"low"', '"Low"', '"a"',
]

DOCUMENTS = [
    "[]", '"x"', "3", "null", "", "  ", "Sure! Here is the JSON", '```json\n{"x": "a"}\n```', "\n```json",
    '{"x": "a",}', "{'x': 'a'}", '{"x": "a"', '{"x": "a', '{"x": "a"} thanks', '{"x": "a" "y": 1}',
    '{"x": "a", "extra": 1}', '{"x": "a", "x": "b"}', '{\n "x": tru}', "Here:\n{}", "x", '{"x" "a"}',
    '{"x": [1,]}', '{"x": [1 2]}', '{"x": "a\\q"}', '{"x": 01}', "{}", '{"x": "a"}}',
]


def run(model, raw, strict):
    try:
        out = model.model_validate_json(raw, strict=strict)
        return {"ok": str(out)}
    except ValidationError as error:
        return {"errors": [[list(e["loc"]), e["type"], e["msg"]] for e in error.errors()]}


cases = []
for model in MODELS:
    for value in VALUES:
        for strict in (False, True):
            raw = '{"x": %s}' % value
            cases.append({"model": model.__name__, "raw": raw, "strict": strict, **run(model, raw, strict)})
    cases.append({"model": model.__name__, "raw": "{}", "strict": False, **run(model, "{}", False)})

for raw in DOCUMENTS:
    cases.append({"model": "Str", "raw": raw, "strict": False, **run(Str, raw, False)})

for raw in ['{"count": "2.5", "category": "x", "note": 4}', '{"category": "billing", "count": "4", "extra": 1}']:
    cases.append({"model": "Two", "raw": raw, "strict": False, **run(Two, raw, False)})

lines = ",\n".join("    " + json.dumps(case) for case in cases)
Path(__file__).with_name("pydanticSim.fixture.json").write_text(
    '{\n  "pydantic": "%s",\n  "cases": [\n%s\n  ]\n}\n' % (VERSION, lines), encoding="utf-8", newline="\n"
)
print(len(cases), "cases from Pydantic", VERSION)
