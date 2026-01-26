from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from typing import Optional
from datetime import date
import structlog
import io

from app.models.schemas import ReportParams, ReportPreview
from app.services.report_generator import ReportGenerator
from app.utils.auth import get_current_user

router = APIRouter()
logger = structlog.get_logger()


@router.get("/stock-summary")
async def stock_summary_report(
    warehouse_id: Optional[str] = None,
    format: str = Query("PDF", enum=["PDF", "Excel"]),
    user = Depends(get_current_user)
):
    """Generate stock summary report."""
    try:
        generator = ReportGenerator()
        params = ReportParams(
            report_type="stock-summary",
            warehouse_id=warehouse_id,
            format=format
        )

        if format == "PDF":
            content = await generator.generate_stock_summary_pdf(params)
            media_type = "application/pdf"
            filename = f"stock-summary-{date.today()}.pdf"
        else:
            content = await generator.generate_stock_summary_excel(params)
            media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            filename = f"stock-summary-{date.today()}.xlsx"

        return StreamingResponse(
            io.BytesIO(content),
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        logger.error("Failed to generate stock summary report", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to generate report")


@router.get("/stock-valuation")
async def stock_valuation_report(
    warehouse_id: Optional[str] = None,
    format: str = Query("PDF", enum=["PDF", "Excel"]),
    user = Depends(get_current_user)
):
    """Generate stock valuation report."""
    try:
        generator = ReportGenerator()
        params = ReportParams(
            report_type="stock-valuation",
            warehouse_id=warehouse_id,
            format=format
        )

        if format == "PDF":
            content = await generator.generate_valuation_pdf(params)
            media_type = "application/pdf"
            filename = f"stock-valuation-{date.today()}.pdf"
        else:
            content = await generator.generate_valuation_excel(params)
            media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            filename = f"stock-valuation-{date.today()}.xlsx"

        return StreamingResponse(
            io.BytesIO(content),
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        logger.error("Failed to generate valuation report", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to generate report")


@router.get("/movement-history")
async def movement_history_report(
    warehouse_id: Optional[str] = None,
    start_date: date = Query(...),
    end_date: date = Query(...),
    format: str = Query("PDF", enum=["PDF", "Excel"]),
    user = Depends(get_current_user)
):
    """Generate movement history report."""
    try:
        generator = ReportGenerator()
        params = ReportParams(
            report_type="movement-history",
            warehouse_id=warehouse_id,
            start_date=start_date,
            end_date=end_date,
            format=format
        )

        if format == "PDF":
            content = await generator.generate_movement_pdf(params)
            media_type = "application/pdf"
            filename = f"movement-history-{start_date}-{end_date}.pdf"
        else:
            content = await generator.generate_movement_excel(params)
            media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            filename = f"movement-history-{start_date}-{end_date}.xlsx"

        return StreamingResponse(
            io.BytesIO(content),
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        logger.error("Failed to generate movement report", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to generate report")


@router.get("/low-stock")
async def low_stock_report(
    warehouse_id: Optional[str] = None,
    format: str = Query("PDF", enum=["PDF", "Excel"]),
    user = Depends(get_current_user)
):
    """Generate low stock alert report."""
    try:
        generator = ReportGenerator()
        params = ReportParams(
            report_type="low-stock",
            warehouse_id=warehouse_id,
            format=format
        )

        if format == "PDF":
            content = await generator.generate_low_stock_pdf(params)
            media_type = "application/pdf"
            filename = f"low-stock-{date.today()}.pdf"
        else:
            content = await generator.generate_low_stock_excel(params)
            media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            filename = f"low-stock-{date.today()}.xlsx"

        return StreamingResponse(
            io.BytesIO(content),
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        logger.error("Failed to generate low stock report", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to generate report")


@router.get("/expiry")
async def expiry_report(
    warehouse_id: Optional[str] = None,
    days_ahead: int = Query(30, ge=1, le=365),
    format: str = Query("PDF", enum=["PDF", "Excel"]),
    user = Depends(get_current_user)
):
    """Generate expiry report."""
    try:
        generator = ReportGenerator()
        params = ReportParams(
            report_type="expiry",
            warehouse_id=warehouse_id,
            days_ahead=days_ahead,
            format=format
        )

        if format == "PDF":
            content = await generator.generate_expiry_pdf(params)
            media_type = "application/pdf"
            filename = f"expiry-report-{date.today()}.pdf"
        else:
            content = await generator.generate_expiry_excel(params)
            media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            filename = f"expiry-report-{date.today()}.xlsx"

        return StreamingResponse(
            io.BytesIO(content),
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        logger.error("Failed to generate expiry report", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to generate report")


@router.get("/{report_id}/preview")
async def preview_report(
    report_id: str,
    warehouse_id: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    user = Depends(get_current_user)
) -> ReportPreview:
    """Get report preview with summary data."""
    try:
        generator = ReportGenerator()
        params = ReportParams(
            report_type=report_id,
            warehouse_id=warehouse_id,
            start_date=start_date,
            end_date=end_date
        )

        preview = await generator.get_preview(params)
        return preview
    except Exception as e:
        logger.error("Failed to generate report preview", error=str(e))
        raise HTTPException(status_code=500, detail="Failed to generate preview")
