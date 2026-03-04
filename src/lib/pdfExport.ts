import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const CONTENT_WIDTH_PX = 794; // ~210mm at 96dpi for consistent scaling
const SCALE = 2;

/**
 * Renders proposal HTML (same as screen preview) to a multi-page PDF
 * with matching font sizes, headings, bullets, and spacing.
 * @param isRtl - when true (e.g. Hebrew), layout is right-to-left; otherwise LTR (English).
 */
export async function exportProposalToPdf(
  htmlContent: string,
  filename: string,
  isRtl?: boolean
): Promise<void> {
  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-9999px";
  wrapper.style.top = "0";
  wrapper.style.width = `${CONTENT_WIDTH_PX}px`;
  wrapper.style.background = "#ffffff";
  wrapper.style.padding = "24px";
  wrapper.style.fontFamily = "ui-sans-serif, system-ui, sans-serif, 'Segoe UI', Roboto, sans-serif";
  wrapper.style.fontSize = "16px";
  wrapper.style.lineHeight = "1.6";
  wrapper.style.color = "#0f172a";
  if (isRtl) {
    wrapper.style.direction = "rtl";
    wrapper.style.textAlign = "right";
  }
  wrapper.setAttribute("aria-hidden", "true");
  wrapper.className = "prose prose-slate max-w-none";
  wrapper.innerHTML = htmlContent;

  document.body.appendChild(wrapper);

  // Brief delay so layout and styles are applied before capture
  await new Promise((r) => setTimeout(r, 50));

  try {
    const canvas = await html2canvas(wrapper, {
      scale: SCALE,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });

    document.body.removeChild(wrapper);

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const pageHeightPx = imgWidth * (A4_HEIGHT_MM / A4_WIDTH_MM);
    let offset = 0;
    let page = 0;

    while (offset < imgHeight) {
      if (page > 0) doc.addPage();
      const sliceHeight = Math.min(pageHeightPx, imgHeight - offset);
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = imgWidth;
      pageCanvas.height = sliceHeight;
      const ctx = pageCanvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, imgWidth, sliceHeight);
      ctx.drawImage(
        canvas,
        0, offset, imgWidth, sliceHeight,
        0, 0, imgWidth, sliceHeight
      );
      const imgData = pageCanvas.toDataURL("image/png");
      const pageHeightMm = (sliceHeight / imgWidth) * A4_WIDTH_MM;
      doc.addImage(imgData, "PNG", 0, 0, A4_WIDTH_MM, pageHeightMm);
      offset += sliceHeight;
      page++;
    }

    doc.save(filename);
  } catch (err) {
    document.body.removeChild(wrapper);
    throw err;
  }
}
