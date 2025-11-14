import { Link } from 'react-router-dom';
import logo from '@/assets/logo.png';

interface LogoProps {
  to?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

const Logo = ({ to = '/', className = '', size = 'md', showText = true }: LogoProps) => {
  const sizeClasses = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-16'
  };

  const content = (
    <div className={`flex items-center gap-2 ${className}`}>
      <img 
        src={logo} 
        alt="People Matrimony Logo" 
        className={`${sizeClasses[size]} w-auto hover-scale transition-all duration-300`}
      />
      {showText && (
        <span className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent hidden sm:inline">
          People Matrimony
        </span>
      )}
    </div>
  );

  return to ? (
    <Link to={to} className="hover:opacity-90 transition-opacity">
      {content}
    </Link>
  ) : (
    content
  );
};

export default Logo;