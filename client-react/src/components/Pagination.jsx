import './Pagination.css';

const Pagination = ({ totalItems, itemsPerPage, currentPage, onPageChange }) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return null;

    const handlePrevious = () => {
        if (currentPage > 1) {
            onPageChange(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            onPageChange(currentPage + 1);
        }
    };

    // Generate page numbers to display
    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Always show first page
            pages.push(1);

            // Calculate start and end of visible pages around current page
            //currentPage=10
            let start = Math.max(2, currentPage - 1);//9    
            let end = Math.min(totalPages - 1, currentPage + 1);//11

            // Adjust if at the beginning
            if (currentPage <= 3) {
                end = Math.min(totalPages - 1, 4);
            }

            // Adjust if at the end
            if (currentPage >= totalPages - 2) {
                start = Math.max(2, totalPages - 3);
            }

            // Add ellipsis if needed
            if (start > 2) {
                pages.push('...');
            }

            // Add visible pages
            for (let i = start; i <= end; i++) {
                pages.push(i);
            }

            // Add ellipsis if needed
            if (end < totalPages - 1) {
                pages.push('...');
            }

            // Always show last page
            pages.push(totalPages);
        }
        // console.log(pages);

        return pages;
    };

    return (
        <div className="pagination-container">
            <button
                className="pagination-btn"
                onClick={handlePrevious}
                disabled={currentPage === 1}
            >
                ‹
            </button>

            <div className="pagination-numbers">
                {getPageNumbers().map((page, index) => (
                    <button
                        key={index}
                        className={`pagination-number ${currentPage === page ? 'active' : ''} ${page === '...' ? 'ellipsis' : ''}`}
                        onClick={() => typeof page === 'number' ? onPageChange(page) : null}
                        disabled={page === '...'}
                    >
                        {page}
                    </button>
                ))}
            </div>

            <button
                className="pagination-btn"
                onClick={handleNext}
                disabled={currentPage === totalPages}
            >
                ›
            </button>
        </div>
    );
};

export default Pagination;
