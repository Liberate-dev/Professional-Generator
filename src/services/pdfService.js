import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function exportToPDF(elementId, filename) {
    const element = document.getElementById(elementId);
    if (!element) {
        console.error('[PDF Export] Element not found:', elementId);
        return;
    }

    const safeName = (filename || 'document').replace(/[^a-zA-Z0-9_\-\s]/g, '').replace(/\s+/g, '_');

    // Clone and style for print
    const clone = element.cloneNode(true);
    clone.removeAttribute('id');

    // Remove any inline-comment UI elements from the clone
    clone.querySelectorAll('.section-comment-area, .section-comment-btn, .section-comment-bubble, .section-comment-input, .revision-submit-bar').forEach((el) => el.remove());

    clone.style.cssText = `
        color: #1a1a1a;
        background: #ffffff;
        padding: 40px;
        font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
        font-size: 12px;
        line-height: 1.7;
        width: 750px;
        box-sizing: border-box;
    `;

    // Apply print-friendly inline styles
    applyPrintStyles(clone);

    // Offscreen container
    const container = document.createElement('div');
    container.style.cssText = 'position: fixed; left: -10000px; top: 0; width: 800px; z-index: -1; background: #fff;';
    container.appendChild(clone);
    document.body.appendChild(container);

    try {
        const canvas = await html2canvas(clone, {
            scale: 2,
            useCORS: true,
            backgroundColor: '#ffffff',
            logging: false,
            width: 750,
            windowWidth: 800,
        });

        // A4 in mm
        const pageW = 210;
        const pageH = 297;
        const margin = 12;
        const contentW = pageW - margin * 2;
        const contentH = pageH - margin * 2;

        const ratio = contentW / canvas.width; // mm per canvas-pixel
        const pageHeightPx = contentH / ratio; // canvas pixels per page

        // Find safe split points by scanning DOM elements
        const splitPoints = findSafeSplitPoints(clone, pageHeightPx, canvas.height);

        const pdf = new jsPDF('p', 'mm', 'a4');

        for (let i = 0; i < splitPoints.length; i++) {
            if (i > 0) pdf.addPage();

            const srcY = splitPoints[i];
            const endY = i + 1 < splitPoints.length ? splitPoints[i + 1] : canvas.height;
            const sliceH = endY - srcY;

            if (sliceH <= 0) continue;

            const pageCanvas = document.createElement('canvas');
            pageCanvas.width = canvas.width;
            pageCanvas.height = sliceH;

            const ctx = pageCanvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
            ctx.drawImage(canvas, 0, srcY, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

            const pageImg = pageCanvas.toDataURL('image/jpeg', 0.95);
            const sliceHmm = sliceH * ratio;

            pdf.addImage(pageImg, 'JPEG', margin, margin, contentW, sliceHmm);
        }

        pdf.save(`${safeName}.pdf`);
    } catch (err) {
        console.error('[PDF Export] Error:', err);
        alert('PDF export failed: ' + err.message);
    } finally {
        document.body.removeChild(container);
    }
}

/**
 * Scan DOM elements to find safe Y-positions for page splits.
 * Avoids splitting mid-element (headings, paragraphs, table rows, list items).
 */
function findSafeSplitPoints(container, pageHeightPx, totalHeight) {
    const points = [0];
    let currentPageEnd = pageHeightPx;

    // Get all block-level elements with their positions
    const elements = container.querySelectorAll('h1, h2, h3, h4, p, li, tr, table, blockquote, pre, .doc-section');
    const rects = [];
    for (const el of elements) {
        const r = el.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        rects.push({
            top: (r.top - containerRect.top) * 2, // multiply by scale (2)
            bottom: (r.bottom - containerRect.top) * 2,
            height: r.height * 2,
        });
    }

    while (currentPageEnd < totalHeight) {
        // Find the best split point near currentPageEnd
        // Look for an element boundary that's closest to (but before) the ideal page break
        let bestSplit = currentPageEnd;

        for (const rect of rects) {
            // If this element straddles the page break, split before it
            if (rect.top < currentPageEnd && rect.bottom > currentPageEnd) {
                // Element crosses the page boundary — split just before this element
                if (rect.top > points[points.length - 1] + pageHeightPx * 0.3) {
                    // Only if the element is at least 30% into the page (avoid tiny pages)
                    bestSplit = rect.top;
                }
                break;
            }
        }

        // Find the closest element gap to the ideal split point
        let closestGap = currentPageEnd;
        let closestDist = Infinity;

        for (const rect of rects) {
            // Check if element bottom is near the ideal page break (within 15%)
            const dist = Math.abs(rect.bottom - currentPageEnd);
            if (dist < closestDist && rect.bottom > points[points.length - 1] + pageHeightPx * 0.5 && rect.bottom <= currentPageEnd + pageHeightPx * 0.15) {
                closestDist = dist;
                closestGap = rect.bottom;
            }
            // Also check element top as a split point
            const topDist = Math.abs(rect.top - currentPageEnd);
            if (topDist < closestDist && rect.top > points[points.length - 1] + pageHeightPx * 0.5 && rect.top <= currentPageEnd + pageHeightPx * 0.15) {
                closestDist = topDist;
                closestGap = rect.top;
            }
        }

        // Use the better of the two approaches
        const splitY = closestDist < pageHeightPx * 0.15 ? closestGap : bestSplit;

        if (splitY <= points[points.length - 1]) {
            // Safety: prevent infinite loop
            points.push(currentPageEnd);
            currentPageEnd += pageHeightPx;
        } else {
            points.push(splitY);
            currentPageEnd = splitY + pageHeightPx;
        }
    }

    return points;
}

function applyPrintStyles(clone) {
    // 1. Clean UI artifacts from clone
    clone.querySelectorAll('.section-comment-area, .section-comment-btn, .section-comment-bubble, .section-comment-input, .revision-submit-bar').forEach((el) => {
        el.style.display = 'none';
    });

    // 2. Apply explicit light-mode styles inline (overrides dark mode CSS)
    clone.style.backgroundColor = '#ffffff';
    clone.style.color = '#111827';

    clone.querySelectorAll('table').forEach((t) => {
        t.style.cssText = 'width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 12px; font-family: sans-serif; background-color: #ffffff;';
    });
    clone.querySelectorAll('th').forEach((th) => {
        // Professional light gray header, dark text
        th.style.cssText = 'background-color: #f3f4f6; color: #111827; border: 1px solid #d1d5db; padding: 10px 12px; text-align: left; font-weight: 600;';
    });
    clone.querySelectorAll('td').forEach((td) => {
        // Forced white background and dark text to prevent dark-mode bleed
        td.style.cssText = 'background-color: #ffffff; color: #1f2937; border: 1px solid #d1d5db; padding: 8px 12px;';
    });
    clone.querySelectorAll('h1').forEach((el) => {
        el.style.cssText = 'color: #111827; font-size: 24px; margin: 24px 0 12px 0; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px; font-weight: bold;';
    });
    clone.querySelectorAll('h2').forEach((el) => {
        el.style.cssText = 'color: #1f2937; font-size: 18px; margin: 20px 0 10px 0; font-weight: 600;';
    });
    clone.querySelectorAll('h3, h4').forEach((el) => {
        el.style.cssText = 'color: #374151; font-size: 14px; margin: 16px 0 8px 0; font-weight: 600;';
    });
    clone.querySelectorAll('strong, b').forEach((el) => {
        el.style.color = '#111827';
    });
    clone.querySelectorAll('p, li').forEach((el) => {
        el.style.cssText = 'color: #374151; margin: 6px 0; font-size: 12px; line-height: 1.5;';
    });
    clone.querySelectorAll('ul, ol').forEach((el) => {
        el.style.cssText = 'padding-left: 24px; margin: 12px 0;';
    });
    clone.querySelectorAll('blockquote').forEach((el) => {
        el.style.cssText = 'border-left: 4px solid #d1d5db; padding-left: 16px; margin: 16px 0; color: #4b5563; background-color: #f9fafb; padding: 12px;';
    });
}
