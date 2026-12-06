import React from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const Pagination = ({ page, pages, total, onPageChange }) => {
  if (!pages || pages <= 1) return null;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        paddingTop: '1rem',
        marginTop: '1rem',
        borderTop: '1px solid #e2e8f0',
      }}
    >
      <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>
        Page <strong>{page}</strong> of <strong>{pages}</strong>
        {typeof total === 'number' && (
          <span> &bull; {total} total record{total === 1 ? '' : 's'}</span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="btn btn-secondary btn-sm"
          aria-label="Previous page"
        >
          <FaChevronLeft size={11} />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className="btn btn-secondary btn-sm"
          aria-label="Next page"
        >
          <span>Next</span>
          <FaChevronRight size={11} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
