import React, { useState } from 'react';

const TREE_WHITE_BG_B64 = 'DATA_WILL_BE_INJECTED_HERE';
const TREE_COLOR_BG_B64 = 'DATA_WILL_BE_INJECTED_HERE';

export default function TreeBrandBot() {
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  const BRAND_COLORS = {
    'apple': '#000000',
    'microsoft': '#00A4EF',
    'google': '#4285F4',
    'amazon': '#FF9900',
    'facebook': '#1877F2',
    'meta': '#0A66C2',
    'nike': '#111111',
    'adidas': '#000000',
    'coca-cola': '#F40009',
    'pepsi': '#004B93',
    'starbucks': '#00704A',
    'tesla': '#E82127',
    'netflix': '#221F1F',
    'spotify': '#1DB954',
    'uber': '#000000',
    'airbnb': '#FF5A5F',
    'samsung': '#1428A0',
    'sony': '#000000',
    'lg': '#D60C30',
    'intel': '#0071C5',
    'ibm': '#0F62FE',
    'oracle': '#F80000',
    'salesforce': '#00A1DF',
    'slack': '#E01E5A',
    'zoom': '#0B5CFF',
    'dropbox': '#0061FF',
    'github': '#24292E',
    'gitlab': '#FC6D26',
    'docker': '#2496ED',
    'kubernetes': '#326CE5',
    'rwe': '#003DA5',
    'eon': '#00A0D2',
    'siemens': '#009999',
    'philips': '#003366',
    'bosch': '#003366',
    'audi': '#E81C24',
    'bmw': '#003D7A',
    'mercedes': '#00A6A6',
    'volkswagen': '#001E50',
    'toyota': '#EB0A1E',
    'honda': '#003DA5',
    'nissan': '#0066B2',
    'hyundai': '#003478',
  };

  const shiftHueInImage = async (imageb64, targetHex) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        const tr = parseInt(targetHex.slice(1, 3), 16) / 255;
        const tg = parseInt(targetHex.slice(3, 5), 16) / 255;
        const tb = parseInt(targetHex.slice(5, 7), 16) / 255;

        const max = Math.max(tr, tg, tb);
        const min = Math.min(tr, tg, tb);
        const delta = max - min;
        let targetH = 0;
        if (delta !== 0) {
          if (max === tr) targetH = ((tg - tb) / delta) % 6;
          else if (max === tg) targetH = (tb - tr) / delta + 2;
          else targetH = (tr - tg) / delta + 4;
        }
        targetH = targetH / 6;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i] / 255;
          const g = data[i + 1] / 255;
          const b = data[i + 2] / 255;
          const a = data[i + 3] / 255;

          if (a < 0.05) continue;

          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const delta = max - min;
          let h = 0, s = 0, v = max;

          if (max !== 0) s = delta / max;

          if (delta !== 0) {
            if (max === r) h = ((g - b) / delta) % 6;
            else if (max === g) h = (b - r) / delta + 2;
            else h = (r - g) / delta + 4;
          }
          h = h / 6;

          if (s > 0.1) {
            h = targetH;
          }

          const c = v * s;
          const hp = h * 6;
          const x = c * (1 - Math.abs((hp % 2) - 1));
          let r1 = 0, g1 = 0, b1 = 0;

          if (hp < 1) { r1 = c; g1 = x; }
          else if (hp < 2) { r1 = x; g1 = c; }
          else if (hp < 3) { g1 = c; b1 = x; }
          else if (hp < 4) { g1 = x; b1 = c; }
          else if (hp < 5) { r1 = x; b1 = c; }
          else { r1 = c; b1 = x; }

          const m = v - c;
          data[i] = Math.round((r1 + m) * 255);
          data[i + 1] = Math.round((g1 + m) * 255);
          data[i + 2] = Math.round((b1 + m) * 255);
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = 'data:image/png;base64,' + imageb64;
    });
  };

  const findSimilarBrands = (query) => {
    const lower = query.toLowerCase();
    return Object.keys(BRAND_COLORS)
      .filter(k => k.includes(lower) || lower.includes(k))
      .slice(0, 5);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setSuggestions([]);

    if (!company.trim()) {
      setError('Please enter a company name');
      return;
    }

    const searchKey = company.toLowerCase().trim();
    
    if (!(searchKey in BRAND_COLORS)) {
      const similar = findSimilarBrands(searchKey);
      if (similar.length > 0) {
        setSuggestions(similar);
        setError('Company not found. Did you mean:');
      } else {
        setError('Company not found. Try a different name.');
      }
      return;
    }

    setLoading(true);
    try {
      const hexColor = BRAND_COLORS[searchKey];
      
      const img1 = await shiftHueInImage(TREE_WHITE_BG_B64, hexColor);
      const img2 = await shiftHueInImage(TREE_COLOR_BG_B64, hexColor);

      setResult({
        company: company.charAt(0).toUpperCase() + company.slice(1),
        hexColor,
        whiteBgImage: img1,
        colorBgImage: img2,
      });
      setCompany('');
    } catch (err) {
      setError('Error processing images. Try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = (dataUrl, filename) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    link.click();
  };

  return (
    <div style={{ padding: '2rem 0' }}>
      <form onSubmit={handleSearch} style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
          <input
            type="text"
            placeholder="Enter company name (e.g., Nike, Apple, Spotify)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            style={{
              flex: 1,
              padding: '10px 12px',
              fontSize: '14px',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 'var(--border-radius-md)',
              background: 'var(--color-background-primary)',
              color: 'var(--color-text-primary)',
            }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 20px',
              background: 'var(--color-background-primary)',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: 'var(--border-radius-md)',
              cursor: loading ? 'not-allowed' : 'pointer',
              color: 'var(--color-text-primary)',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            {loading ? 'Processing...' : 'Generate'}
          </button>
        </div>

        {error && (
          <div style={{ marginBottom: '12px' }}>
            <p style={{
              fontSize: '13px',
              color: 'var(--color-text-danger)',
              margin: '0 0 8px 0',
            }}>
              ⚠️ {error}
            </p>
            {suggestions.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {suggestions.map(sugg => (
                  <button
                    key={sugg}
                    type="button"
                    onClick={() => {
                      setCompany(sugg);
                      setError('');
                      setSuggestions([]);
                    }}
                    style={{
                      padding: '6px 12px',
                      fontSize: '12px',
                      background: 'var(--color-background-secondary)',
                      border: '0.5px solid var(--color-border-tertiary)',
                      borderRadius: 'var(--border-radius-md)',
                      cursor: 'pointer',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {sugg.charAt(0).toUpperCase() + sugg.slice(1)}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </form>

      {result && (
        <div style={{
          background: 'var(--color-background-secondary)',
          borderRadius: 'var(--border-radius-lg)',
          padding: '1.5rem',
          border: '0.5px solid var(--color-border-tertiary)',
        }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: 500,
              color: 'var(--color-text-primary)',
              margin: '0 0 8px 0',
            }}>
              {result.company} Brand Color
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                background: result.hexColor,
                borderRadius: 'var(--border-radius-md)',
                border: '0.5px solid var(--color-border-tertiary)',
              }} />
              <code style={{
                fontSize: '14px',
                fontWeight: 500,
                color: 'var(--color-text-primary)',
                letterSpacing: '0.5px',
              }}>
                {result.hexColor.toUpperCase()}
              </code>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div>
              <p style={{
                fontSize: '13px',
                color: 'var(--color-text-secondary)',
                margin: '0 0 12px 0',
                fontWeight: 500,
              }}>
                Tree on White Background
              </p>
              <img
                src={result.whiteBgImage}
                alt="White background tree"
                style={{
                  width: '100%',
                  borderRadius: 'var(--border-radius-md)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  marginBottom: '12px',
                }}
              />
              <button
                onClick={() => downloadImage(result.whiteBgImage, `${result.company.toLowerCase()}_tree_white_bg.png`)}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: 'var(--color-background-primary)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  borderRadius: 'var(--border-radius-md)',
                  cursor: 'pointer',
                  color: 'var(--color-text-primary)',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                ⬇ Download
              </button>
            </div>

            <div>
              <p style={{
                fontSize: '13px',
                color: 'var(--color-text-secondary)',
                margin: '0 0 12px 0',
                fontWeight: 500,
              }}>
                White Tree on Color Background
              </p>
              <img
                src={result.colorBgImage}
                alt="Color background tree"
                style={{
                  width: '100%',
                  borderRadius: 'var(--border-radius-md)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  marginBottom: '12px',
                }}
              />
              <button
                onClick={() => downloadImage(result.colorBgImage, `${result.company.toLowerCase()}_tree_color_bg.png`)}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: 'var(--color-background-primary)',
                  border: '0.5px solid var(--color-border-tertiary)',
                  borderRadius: 'var(--border-radius-md)',
                  cursor: 'pointer',
                  color: 'var(--color-text-primary)',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
              >
                ⬇ Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
