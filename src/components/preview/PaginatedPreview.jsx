import { cloneElement, useEffect, useLayoutEffect, useRef, useState } from 'react';

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;

export default function PaginatedPreview({
  children,
  fitToWidth = true,
  onPageCountChange,
}) {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const pagesRef = useRef(null);
  const [pageGroups, setPageGroups] = useState(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const childProps = children?.props || {};

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;

    const updateWidth = () => {
      const nextWidth = node.getBoundingClientRect().width;
      if (nextWidth > 0) {
        setContainerWidth((prev) => (Math.abs(prev - nextWidth) < 0.5 ? prev : nextWidth));
      }
    };

    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width ?? node.getBoundingClientRect().width;
      if (width > 0) {
        setContainerWidth((prev) => (Math.abs(prev - width) < 0.5 ? prev : width));
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const measureRoot = measureRef.current;
    const inner = measureRoot?.querySelector('.preview-page-inner');
    if (!inner) return;

    const innerRect = inner.getBoundingClientRect();
    const header = inner.querySelector('.prev-header');
    const blocks = Array.from(inner.querySelectorAll('[data-preview-block]'));
    const nextGroups = [[]];
    let usedHeight = header ? header.getBoundingClientRect().bottom - innerRect.top : 28;

    blocks.forEach((block) => {
      const style = getComputedStyle(block);
      const blockHeight = block.getBoundingClientRect().height + parseFloat(style.marginBottom || '0');
      if (nextGroups[nextGroups.length - 1].length > 0 && usedHeight + blockHeight > PAGE_HEIGHT - 24) {
        nextGroups.push([]);
        usedHeight = 28;
      }
      nextGroups[nextGroups.length - 1].push(block.dataset.previewBlock);
      usedHeight += blockHeight;
    });

    const signature = JSON.stringify(nextGroups);
    setPageGroups((current) => (JSON.stringify(current) === signature ? current : nextGroups));
  }, [
    childProps.data,
    childProps.accentColor,
    childProps.template,
    childProps.contentLanguage,
    fitToWidth,
    containerWidth,
  ]);

  const fullPreview = cloneElement(children, { pageSections: null, showHeader: true });
  const pages = pageGroups || [null];

  useEffect(() => {
    onPageCountChange?.(pages.length);
  }, [pages.length, onPageCountChange]);

  useLayoutEffect(() => {
    const pagesNode = pagesRef.current;
    if (!pagesNode) return undefined;

    const updateHeight = () => {
      const nextHeight = pagesNode.offsetHeight;
      if (nextHeight > 0) {
        setContentHeight((prev) => (Math.abs(prev - nextHeight) < 1 ? prev : nextHeight));
      }
    };

    updateHeight();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(updateHeight);
    observer.observe(pagesNode);
    return () => observer.disconnect();
  }, [
    pages,
    containerWidth,
    childProps.data,
    childProps.accentColor,
    childProps.template,
    childProps.contentLanguage,
  ]);

  const scale = fitToWidth && containerWidth > 0 ? Math.min(1, containerWidth / PAGE_WIDTH) : 1;
  const scaledWidth = Math.round(PAGE_WIDTH * scale);
  const scaledHeight = contentHeight > 0 ? Math.ceil(contentHeight * scale) : undefined;

  return (
    <div
      ref={containerRef}
      className="preview-paginated-root preview-fit-frame"
      style={{
        width: '100%',
        display: 'block',
        overflowX: fitToWidth ? 'visible' : 'auto',
        overflowY: 'visible',
        paddingBottom: fitToWidth ? 0 : 8,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        <div
          ref={measureRef}
          className="preview-measure"
          style={{
            position: 'static',
            width: PAGE_WIDTH,
            visibility: 'hidden',
          }}
        >
          {fullPreview}
        </div>
      </div>
      <div
        className="preview-scaled-shell"
        style={{
          width: scaledWidth,
          height: scaledHeight,
          margin: '0 auto',
          position: 'relative',
        }}
      >
        <div
          ref={pagesRef}
          className="preview-paginated-pages"
          style={{
            width: PAGE_WIDTH,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
        >
          {pages.map((sectionIndexes, pageIndex) => (
            <div className="preview-pdf-page preview-sheet" key={pageIndex}>
              {sectionIndexes === null
                ? fullPreview
                : cloneElement(children, {
                  pageSections: sectionIndexes,
                  showHeader: pageIndex === 0,
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
