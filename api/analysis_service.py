"""Bridge FastAPI to the CrewAI client."""
import sys
from pathlib import Path

CLIENT_DIR = Path(__file__).resolve().parent.parent / "client"
if str(CLIENT_DIR) not in sys.path:
    sys.path.insert(0, str(CLIENT_DIR))

from client import analyze_retail_project  # noqa: E402


def run_analysis(project_description: str) -> dict:
    """Run multi-agent retail analysis and return structured JSON."""
    result = analyze_retail_project(project_description.strip(), return_sections=True)
    if isinstance(result, str):
        return {
            "report": result,
            "sections": [],
            "success": not result.startswith("Error"),
        }
    return result
