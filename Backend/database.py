import json
from pathlib import Path

from models import InvestigationCase


BASE_DIR = Path(__file__).resolve().parent
CASES_DIR = BASE_DIR / "data" / "cases"


def load_cases() -> dict[str, InvestigationCase]:
    loaded_cases: dict[str, InvestigationCase] = {}

    if not CASES_DIR.exists():
        raise RuntimeError(
            f"Case data folder not found: {CASES_DIR}"
        )

    case_files = sorted(CASES_DIR.glob("*.json"))

    if not case_files:
        raise RuntimeError(
            f"No JSON case files found in {CASES_DIR}"
        )

    for file_path in case_files:
        try:
            with file_path.open(
                "r",
                encoding="utf-8"
            ) as file:
                raw_data = json.load(file)

            case = InvestigationCase.model_validate(
                raw_data
            )

        except json.JSONDecodeError as error:
            raise RuntimeError(
                f"Invalid JSON in {file_path.name}: {error}"
            ) from error

        except Exception as error:
            raise RuntimeError(
                f"Invalid case data in {file_path.name}: {error}"
            ) from error

        if case.case_id in loaded_cases:
            raise RuntimeError(
                f"Duplicate case ID detected: {case.case_id}"
            )

        loaded_cases[case.case_id] = case

    print(
        f"Sentinel loaded {len(loaded_cases)} AML cases."
    )

    return loaded_cases

def reset_cases() -> dict[str, InvestigationCase]:
    fresh_cases = load_cases()

    cases.clear()
    cases.update(fresh_cases)

    return cases

cases = load_cases()