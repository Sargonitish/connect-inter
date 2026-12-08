import { useId } from "react";

export function Input({
  label,
  required = false,
  error,
  icon,
  theme = "blue",
  id,
  className = "",
  ...props
}) {
  const autoId = useId();
  const inputId = id || autoId;

  return (
    <div className={`field ${theme === "purple" ? "field--purple" : ""} ${className}`}>
      {label && (
        <label htmlFor={inputId} className="field__label">
          {label}
          {required && <span className="field__required">*</span>}
        </label>
      )}
      <div className="field__control-wrap">
        {icon && <span className="field__icon">{icon}</span>}
        <input
          id={inputId}
          className={`field__input ${icon ? "field__input--with-icon" : ""} ${
            error ? "field__input--error" : ""
          }`}
          aria-invalid={Boolean(error)}
          {...props}
        />
      </div>
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}

export function Select({
  label,
  required = false,
  error,
  options = [],
  theme = "blue",
  id,
  className = "",
  ...props
}) {
  const autoId = useId();
  const selectId = id || autoId;

  return (
    <div className={`field ${theme === "purple" ? "field--purple" : ""} ${className}`}>
      {label && (
        <label htmlFor={selectId} className="field__label">
          {label}
          {required && <span className="field__required">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`field__select ${error ? "field__select--error" : ""}`}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}

export function Textarea({
  label,
  required = false,
  error,
  theme = "blue",
  id,
  className = "",
  ...props
}) {
  const autoId = useId();
  const textareaId = id || autoId;

  return (
    <div className={`field ${theme === "purple" ? "field--purple" : ""} ${className}`}>
      {label && (
        <label htmlFor={textareaId} className="field__label">
          {label}
          {required && <span className="field__required">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`field__textarea ${error ? "field__textarea--error" : ""}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}
