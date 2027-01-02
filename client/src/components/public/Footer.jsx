import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { first } from '../../utils/site'

export default function Footer({ site }) {
  const settings = first(site, 'siteSetting').data
  const name = settings.siteName || 'Mohd Zaid'
  const navigate = useNavigate()

  return (
    <footer id="footer" className="site-footer">
      <div className="container">
        <p className="footer-text">
          Made with <span>React, Node.js, Express &amp; MongoDB</span> and a dash of{' '}
          <span
            className="heart-icon"
            onClick={() => navigate('/admin')}
          >
            <Heart size={14} fill="currentColor" style={{ display: 'inline', verticalAlign: '-2px' }} />
          </span>{' '}
          by <span>{name}</span>
        </p>
      </div>
    </footer>
  )
}
