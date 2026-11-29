'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';
// Импортируем наш массив из папки data (значок @/ указывает на корень проекта)
import { allWorks, type WorkItem } from '@/data/works';
import styles from './Catalog.module.css';

export default function CatalogPage() {
  const [visibleCount, setVisibleCount] = useState(9);
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<{ startX: number; startY: number } | null>(null);
  const didDragRef = useRef(false);

  const resetZoom = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setDragging(null);
  };

  const closeModal = () => {
    resetZoom();
    setSelectedWork(null);
  };

  const openWork = (work: WorkItem) => {
    resetZoom();
    setSelectedWork(work);
  };

  useEffect(() => {
    if (!selectedWork) return;

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoom(1);
        setOffset({ x: 0, y: 0 });
        setDragging(null);
        setSelectedWork(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedWork]);

  const handleShowMore = () => {
    setVisibleCount((prevCount) => prevCount + 9);
  };

  const toggleZoom = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (zoom > 1) {
      resetZoom();
    } else {
      setZoom(2);
    }
  };
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    didDragRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging({
      startX: e.clientX - offset.x,
      startY: e.clientY - offset.y,
    });
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || zoom <= 1) return;
    const dx = e.clientX - dragging.startX;
    const dy = e.clientY - dragging.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDragRef.current = true;
    }
    setOffset({
      x: e.clientX - dragging.startX,
      y: e.clientY - dragging.startY,
    });
  };

  const handlePointerUp = () => {
    setDragging(null);
  };

  const currentWorks = allWorks.slice(0, visibleCount);

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Моите проекти</h1>
      {/* Сетка 3 на 3 */}
      <div className={styles.grid}>
        {currentWorks.map((work, index) => (
          <div key={work.id} className={styles.card}>
            <div
              className={styles.imageWrapper}
              onClick={() => openWork(work)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openWork(work);
                }
              }}
            >
              <Image
                src={work.image}
                alt={work.title}
                fill
                className={styles.image}
                sizes="(max-width: 768px) 100vw, 33vw"
                loading={index < 4 ? 'eager' : 'lazy'}
              />
            </div>

            <div className={styles.content}>
              <h2 className={styles.cardTitle}>{work.title}</h2>
              <p className={styles.description}>{work.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Кнопка "Смотреть еще" */}
      {visibleCount < allWorks.length && (
        <div className={styles.buttonWrapper}>
          <button onClick={handleShowMore} className={styles.button}>
            Вижте още
          </button>
        </div>
      )}

      {/* Модальное окно с увеличением и перетаскиванием */}
      {selectedWork && (
        <div className={styles.lightboxBackdrop} onClick={closeModal}>
          <button
            type="button"
            className={styles.closeButton}
            onClick={closeModal}
            aria-label="Close foto"
          >
            &times;
          </button>

          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.zoomControls}>
              <button type="button" className={styles.zoomButton} onClick={toggleZoom}>
                {zoom > 1 ? '100% (Намали)' : '200% (Увеличи)'}
              </button>
            </div>

            <div
              className={styles.zoomStage}
              style={{
                cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in',
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onClick={() => {
                if (!dragging) {
                  toggleZoom();
                }
              }}
            >
              <div
                style={{
                  transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
                  transition: dragging ? 'none' : 'transform 0.2s ease-out',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Image
                  src={selectedWork.image}
                  alt={selectedWork.title}
                  width={1200}
                  height={900}
                  unoptimized
                  draggable={false}
                  className={styles.lightboxImage}
                />
              </div>
            </div>

            {(selectedWork.title || selectedWork.description) && (
              <p className={styles.lightboxCaption}>
                <strong>{selectedWork.title}</strong>
                {selectedWork.description ? ` — ${selectedWork.description}` : ''}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
