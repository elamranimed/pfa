const Card = ({ children, title, className = "", ...props }) => {
  return (
    <div className={`card ${className}`} {...props}>
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      )}
      {children}
    </div>
  );
};

export default Card;
