/**
 * CampusFind — UI Helper
 * 
 * Shared UI utility functions for error display and form validation.
 */

/**
 * Clears all previous validation error states and messages from a form.
 * @param {HTMLFormElement} form 
 */
function clearFormErrors(form) {
    if (!form) return;
    form.querySelectorAll('.form-input, .form-select, .form-textarea').forEach(input => {
        input.classList.remove('error');
    });
    form.querySelectorAll('.form-error').forEach(el => el.remove());
}

/**
 * Displays per-field error messages below each failing field in a form.
 * @param {HTMLFormElement} form 
 * @param {Array<Object>|Array<string>} errors - Array of express-validator error objects {path, msg} or string messages
 */
function showFormErrors(form, errors) {
    if (!form || !errors) return;
    clearFormErrors(form);

    errors.forEach(err => {
        // express-validator error shape: { path: 'field_name', msg: '...' } or string
        const fieldName = typeof err === 'object' ? err.path : null;
        const msg = typeof err === 'object' ? err.msg : err;

        if (!fieldName) return;

        const input = form.querySelector(`[name="${fieldName}"], #${fieldName}`);
        if (input) {
            input.classList.add('error');
            
            // Check if error element already exists next to input
            let errorEl = input.parentNode.querySelector('.form-error');
            if (!errorEl) {
                errorEl = document.createElement('span');
                errorEl.className = 'form-error';
                input.parentNode.appendChild(errorEl);
            }
            errorEl.textContent = msg;
        }
    });
}

// Export for ES modules and global scope
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { clearFormErrors, showFormErrors };
} else {
    window.clearFormErrors = clearFormErrors;
    window.showFormErrors = showFormErrors;
}
