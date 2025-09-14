import { ProgressSpinner } from "primereact/progressspinner"
import "./Loader.scss"

interface LoaderProps {
  text?: string;
  variant?: "default" | "compact" | "fullscreen" | "horizontal";
  className?: string;
  color?: string;
  strokeWidth?: number;
}

export default function Loader({ 
  text = "Chargement en cours...", 
  variant = "default",
  className = "",
  color,
  strokeWidth
}: LoaderProps) {
  const variantClass = variant !== "default" ? `Loader--${variant}` : "";
  
  // Style personnalisé pour le spinner si une couleur est fournie
  const spinnerStyle = color ? {
    '--spinner-color': color,
    '--spinner-stroke-width': strokeWidth ? `${strokeWidth}px` : '4px'
  } as React.CSSProperties : undefined;
  
  return (
    <div className={`Loader ${variantClass} ${className}`} style={spinnerStyle}>
      <div className="Loader-spinner">
        <ProgressSpinner style={color ? { stroke: color, strokeWidth: strokeWidth } : undefined} />
      </div>
      {text && <div className="Loader-text">{text}</div>}
    </div>
  )
}
