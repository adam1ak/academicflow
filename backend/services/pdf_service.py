from io import BytesIO
from datetime import date

from reportlab.lib.pagesizes import A4
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

# Swiss Monograph print-safe typography (standard PDF Type 1 fonts)
F_SERIF = "Times-Roman"
F_SERIF_BOLD = "Times-Bold"
F_SANS = "Helvetica"
F_SANS_BOLD = "Helvetica-Bold"
F_MONO = "Courier"
F_MONO_BOLD = "Courier-Bold"

# Swiss Monograph Light Print Palette (white paper, black ink, vermilion accent)
COLOR_PAPER = colors.HexColor("#FFFFFF")
COLOR_TINT = colors.HexColor("#F6F5F2")
COLOR_INK = colors.HexColor("#141414")
COLOR_INK_SECONDARY = colors.HexColor("#4A4843")
COLOR_RULE = colors.HexColor("#D8D5CD")
COLOR_ACCENT = colors.HexColor("#B83A17")
COLOR_DONE = colors.HexColor("#1E6B42")


def _build_styles():
    base = getSampleStyleSheet()

    base.add(ParagraphStyle(
        name="AF_Brand",
        fontName=F_SANS_BOLD,
        fontSize=10,
        textColor=COLOR_INK,
        leading=12,
    ))

    base.add(ParagraphStyle(
        name="AF_Meta",
        fontName=F_MONO,
        fontSize=8.5,
        textColor=COLOR_INK_SECONDARY,
        leading=11,
    ))

    base.add(ParagraphStyle(
        name="AF_Title",
        fontName=F_SERIF_BOLD,
        fontSize=22,
        textColor=COLOR_INK,
        leading=26,
        spaceAfter=4,
    ))

    base.add(ParagraphStyle(
        name="AF_Subtitle",
        fontName=F_SANS,
        fontSize=9.5,
        textColor=COLOR_INK_SECONDARY,
        leading=13,
    ))

    base.add(ParagraphStyle(
        name="AF_MetricLabel",
        fontName=F_SANS,
        fontSize=8.5,
        textColor=COLOR_INK_SECONDARY,
        leading=11,
    ))

    base.add(ParagraphStyle(
        name="AF_MetricValue",
        fontName=F_MONO_BOLD,
        fontSize=16,
        textColor=COLOR_INK,
        leading=19,
        spaceBefore=2,
    ))

    base.add(ParagraphStyle(
        name="AF_MetricSub",
        fontName=F_SANS,
        fontSize=8,
        textColor=COLOR_INK_SECONDARY,
        leading=10,
    ))

    base.add(ParagraphStyle(
        name="AF_SectionHeader",
        fontName=F_SERIF_BOLD,
        fontSize=14,
        textColor=COLOR_INK,
        leading=18,
        spaceBefore=18,
        spaceAfter=6,
    ))

    base.add(ParagraphStyle(
        name="AF_TableHeader",
        fontName=F_MONO_BOLD,
        fontSize=8,
        textColor=COLOR_INK_SECONDARY,
        leading=10,
    ))

    base.add(ParagraphStyle(
        name="AF_TableCell",
        fontName=F_SANS,
        fontSize=9,
        textColor=COLOR_INK,
        leading=12,
    ))

    base.add(ParagraphStyle(
        name="AF_TableCellMono",
        fontName=F_MONO,
        fontSize=8.5,
        textColor=COLOR_INK,
        leading=12,
    ))

    return base


def _summary_cell(label: str, value: str, sub: str, styles, accent: bool = False):
    color_hex = COLOR_ACCENT.hexval() if accent else COLOR_INK.hexval()
    return [
        Paragraph(label, styles["AF_MetricLabel"]),
        Paragraph(f'<font color="{color_hex}">{value}</font>', styles["AF_MetricValue"]),
        Paragraph(sub, styles["AF_MetricSub"]),
    ]


def generate_plan_pdf(plan, schedule: list, subjects: list) -> bytes:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=40,
        rightMargin=40,
        topMargin=40,
        bottomMargin=40,
    )

    styles = _build_styles()
    story = []
    content_width = A4[0] - 80

    # Top masthead
    generated_str = date.today().strftime("%b %d, %Y")
    header_table = Table(
        [[
            Paragraph('<font color="#B83A17">&#9632;</font>  AcademicFlow', styles["AF_Brand"]),
            Paragraph(f"Academic Summary  |  {generated_str}", styles["AF_Meta"]),
        ]],
        colWidths=[content_width * 0.55, content_width * 0.45],
    )
    header_table.setStyle(TableStyle([
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LINEBELOW", (0, 0), (-1, 0), 1.5, COLOR_INK),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 14))

    # Plan title
    story.append(Paragraph(f"{plan.name}", styles["AF_Title"]))
    semester_label = getattr(plan, "semester", None) or "Study Plan"
    story.append(Paragraph(
        f"{semester_label}  ·  Max concurrent subjects: {plan.max_concurrent}",
        styles["AF_Subtitle"],
    ))
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=0.75, color=COLOR_RULE))

    # Flat 4-column summary strip (print-safe, hairline dividers)
    total_subjects = len(subjects)
    total_ects = total_subjects * 3
    completed = sum(1 for s in subjects if getattr(s, "is_completed", False))
    completion_pct = f"{round((completed / total_subjects) * 100)}%" if total_subjects > 0 else "0%"
    unlocked = sum(1 for s in subjects if getattr(s, "computed_status", "") != "blocked")
    locked = total_subjects - unlocked

    col_w = content_width / 4
    summary_table = Table(
        [[
            _summary_cell("Subjects", str(total_subjects), f"{unlocked} unlocked · {locked} locked", styles),
            _summary_cell("Completion", completion_pct, f"{completed} of {total_subjects} completed", styles),
            _summary_cell("Credit Load", f"{total_ects} ECTS", "Estimated workload", styles),
            _summary_cell("Max Concurrent", str(plan.max_concurrent), "Per week limit", styles, accent=True),
        ]],
        colWidths=[col_w] * 4,
    )
    summary_table.setStyle(TableStyle([
        ("LINEBEFORE", (1, 0), (-1, 0), 0.5, COLOR_RULE),
        ("LINEBELOW", (0, 0), (-1, 0), 1, COLOR_INK),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ("LEFTPADDING", (0, 0), (0, 0), 0),
        ("LEFTPADDING", (1, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    story.append(summary_table)

    # Subjects table
    story.append(Paragraph("Subjects & Schedule", styles["AF_SectionHeader"]))

    header_row = [
        Paragraph("SUBJECT", styles["AF_TableHeader"]),
        Paragraph("FIELD", styles["AF_TableHeader"]),
        Paragraph("STATUS", styles["AF_TableHeader"]),
        Paragraph("DURATION", styles["AF_TableHeader"]),
    ]
    table_data = [header_row]

    for sbj in subjects:
        is_done = getattr(sbj, "is_completed", False)
        raw_status = getattr(sbj, "computed_status", "ready")
        if is_done:
            status_html = f'<font color="{COLOR_DONE.hexval()}"><b>Completed</b></font>'
        elif raw_status == "blocked":
            status_html = f'<font color="{COLOR_INK_SECONDARY.hexval()}">Blocked</font>'
        else:
            status_html = "Active"

        table_data.append([
            Paragraph(f"<b>{sbj.name}</b>", styles["AF_TableCell"]),
            Paragraph(sbj.field or "General", styles["AF_TableCell"]),
            Paragraph(status_html, styles["AF_TableCell"]),
            Paragraph(f"{sbj.duration}W", styles["AF_TableCellMono"]),
        ])

    subject_table = Table(
        table_data,
        colWidths=[content_width * 0.44, content_width * 0.24, content_width * 0.17, content_width * 0.15],
    )

    subject_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_TINT),
        ("LINEABOVE", (0, 0), (-1, 0), 1, COLOR_INK),
        ("LINEBELOW", (0, 0), (-1, 0), 0.75, COLOR_RULE),
        ("LINEBELOW", (0, 1), (-1, -1), 0.5, COLOR_RULE),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(subject_table)

    story.append(Spacer(1, 24))
    story.append(HRFlowable(width="100%", thickness=0.5, color=COLOR_RULE))
    story.append(Spacer(1, 6))
    story.append(Paragraph("AcademicFlow  ·  Study Plan Summary", styles["AF_Meta"]))

    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
