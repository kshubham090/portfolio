import { useRef } from "react";
import { ArrowUpRight, Maximize2, X } from "lucide-react";
import { Brand, asset, portal } from "./shared";
import "./horizon.css";
export default function HorizonFooter() {
  const lightbox = useRef(null);
  return (
    <footer className="horizon" id="footer">
      <div className="horizon-scene" aria-hidden="true">
        <img src={asset("footer-horizon.webp")} alt="" loading="lazy" />
        <i className="sky-wash" />
        <i className="sun-bloom" />
        <i className="sun-rays" />
        <i className="sky-dissolve" />
        <i className="meadow-scrim" />
      </div>
      <div className="horizon-inner">
        <button
          className="horizon-expand"
          onClick={() => lightbox.current.showModal()}
          aria-label="View meadow train artwork"
        >
          <Maximize2 size={16} /> View artwork
        </button>
        <div className="horizon-glass">
          <div className="horizon-cta">
            <Brand />
            <h2>Ready to invest in your longevity?</h2>
            <a className="horizon-join" href={portal}>
              Become a founding member <ArrowUpRight size={17} />
            </a>
          </div>
          <nav aria-label="Footer">
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
            <a href="#integrations">Integrations</a>
            <a href={portal}>
              Portal Preview <ArrowUpRight size={15} />
            </a>
          </nav>
          <div className="horizon-credit">
            <span>Independent design preview · Search indexing disabled</span>
            <a href="https://mylifeatlas.com/legal/privacy">
              LifeAtlas privacy policy
            </a>
            <a href="#main">Back to top ↑</a>
          </div>
        </div>
      </div>
      <dialog
        className="horizon-lightbox"
        ref={lightbox}
        aria-label="Meadow train artwork"
        onClick={(e) => {
          if (e.target === lightbox.current) lightbox.current.close();
        }}
      >
        <figure>
          <img
            src={asset("footer-horizon.webp")}
            alt="A red train crosses a sunlit meadow of wildflowers beneath a cobalt sky and a bank of white clouds."
            loading="lazy"
          />
          <figcaption>
            <span>Meadow train</span>
            <button onClick={() => lightbox.current.close()} autoFocus>
              <X size={16} /> Close
            </button>
          </figcaption>
        </figure>
      </dialog>
    </footer>
  );
}
