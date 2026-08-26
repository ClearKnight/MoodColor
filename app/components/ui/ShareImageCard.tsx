import React from "react";
// colorConvert import is removed as it is no longer needed.

interface ShareImageCardProps {
  title: string; // User's original input text
  colors: string[]; // Array of hex color codes
  // subtitle?: string; // e.g., "Color Palette" // Kept for now, but not used
}

const ShareImageCard: React.FC<ShareImageCardProps> = ({
  title,
  colors = [],
}) => {
  const cardWidthPx = 360; // Base card width in pixels
  const cardHeightPx = 480; // Base card height in pixels
  const cardPaddingPx = 20; // Padding inside the card container

  const numColors = colors.length;
  // --- Updated Dynamic Sizing Logic Parameters ---
  let elementWidthPx = 55; // New Target width for strips/diameter for circles
  let elementGapPx = 5; // New Target gap between elements

  const minElementWidthPx = 30;
  const minElementGapPx = 5; // New Minimum gap, reduced from 8px to 5px
  const availableContentWidthPx = cardWidthPx - cardPaddingPx * 2; // Width available for strips/circles rows
  if (numColors > 0) {
    let requiredWidth =
      numColors * elementWidthPx + (numColors - 1) * elementGapPx;

    if (requiredWidth > availableContentWidthPx) {
      // Content is too wide, try reducing gap first to its minimum
      requiredWidth =
        numColors * elementWidthPx + (numColors - 1) * minElementGapPx;
      if (requiredWidth > availableContentWidthPx) {
        // Still too wide with min gap, so reduce element width (gap is already min)
        elementGapPx = minElementGapPx;
        elementWidthPx =
          (availableContentWidthPx - (numColors - 1) * elementGapPx) /
          numColors;
        if (elementWidthPx < minElementWidthPx) {
          elementWidthPx = minElementWidthPx;
        }
      } else {
        // Reducing gap to min was enough or exactly right
        elementGapPx = minElementGapPx;
      }
    } else {
      // If it fits with target sizes, no change needed here, elementWidthPx and elementGapPx remain target values
    }
  } else {
    // No colors, default sizes (though nothing will be rendered in strips/circles areas)
  }
  // --- End Dynamic Sizing Logic ---

  // Inline styles for simplicity. These can be moved to a CSS module or globals.css later.
  const styles: { [key: string]: React.CSSProperties } = {
    cardContainer: {
      width: `${cardWidthPx}px`,
      height: `${cardHeightPx}px`,
      backgroundColor: "#FFFFFF", // New: Plain white background
      display: "flex",
      flexDirection: "column",
      padding: `${cardPaddingPx}px`, // General padding, can be adjusted
      fontFamily: '"Inter", Arial, sans-serif',
      boxSizing: "border-box",
      borderRadius: "20px", // New: Added border radius
      position: "relative", // For absolute positioning of elements if needed
    },
    header: {
      textAlign: "center",
      width: "100%",
      flexShrink: 0, // Prevent header from shrinking
    },
    // title: {
    //     fontSize: '28px',
    //     fontWeight: 'bold',
    //     color: '#222',
    //     marginBottom: '25px',
    //     wordWrap: 'break-word',
    //     lineHeight: '1.3',
    // },
    paletteDisplayArea: {
      // New container for strips and circles
      flexGrow: 1, // Allow this area to take up most of the vertical space
      display: "flex",
      flexDirection: "column",
      justifyContent: "center", // Center its content (strips and circles) vertically
      alignItems: "center", // Center its content horizontally
      width: "100%",
      gap: `${elementGapPx * 1.5}px`, // Slightly larger gap between strips row and circles row
    },
    colorStripsContainer: {
      display: "flex",
      justifyContent: "center",
      alignItems: "stretch", // Strips will take height of this container
      gap: `${elementGapPx}px`, // Dynamic gap
      width: "100%",
      height: "220px", // Adjusted height for strips block
    },
    colorStrip: {
      width: `${elementWidthPx}px`, // Dynamic width
      height: "100%",
      borderRadius: `${elementWidthPx / 2}px`, // Capsule shape: radius is half of width
      display: "flex",
      flexDirection: "column",
      alignItems: "center", // Children would be centered horizontally
      justifyContent: "center", // Children would be centered vertically
      boxSizing: "border-box",
      position: "relative",
      overflow: "hidden",
      boxShadow: "0 4px 16px rgba(0,0,0,0.13)",
    },
    circlesContainer: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: `${elementGapPx}px`, // Dynamic gap
      width: "100%",
      flexShrink: 0,
    },
    colorCircle: {
      width: `${elementWidthPx}px`, // Dynamic diameter, same as strip width
      height: `${elementWidthPx}px`, // Dynamic diameter
      borderRadius: "50%",
      boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
    },
    footer: {
      width: "100%",
      textAlign: "center",
      paddingTop: "20px", // Space above footer, adjust as needed
      flexShrink: 0,
    },
    logo: {
      width: "30px",
      height: "30px",
      opacity: 0.7,
    },
    brandNameFooter: {
      fontSize: "10px",
      color: "#999999",
      marginTop: "6px",
      letterSpacing: "0.3px",
    },
    topBrandInfoContainer: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      width: "100%",
      marginBottom: "20px", // Reduced margin for tighter top section
      flexShrink: 0,
    },
    brandNameLeft: {
      fontSize: "14px",
      color: "#333333",
      fontWeight: "500",
    },
    brandNameRight: {
      fontSize: "14px",
      color: "#555555",
      fontWeight: "500",
    },
  };

  return (
    <div style={styles.cardContainer} id="moodColorShareableImage">
      <div style={styles.topBrandInfoContainer}>
        <div style={styles.brandNameLeft}>Moodcolor</div>
        <div style={styles.brandNameRight}>MoodColor palette</div>
      </div>

      {/* New Palette Display Area to group strips and circles */}
      <div style={styles.paletteDisplayArea}>
        {numColors > 0 && (
          <>
            {" "}
            {/* Use Fragment to group strips and circles if they are direct children of paletteDisplayArea */}
            <div style={styles.colorStripsContainer}>
              {colors.map((color, index) => (
                <div
                  key={`strip-${index}`}
                  style={{
                    ...styles.colorStrip,
                    backgroundColor: color,
                  }}
                >
                  {/* HEX display and related elements removed */}
                </div>
              ))}
            </div>
            <div style={styles.circlesContainer}>
              {colors.map((color, index) => {
                const nextColorIndex = (index + 1) % numColors;
                const nextColor = colors[nextColorIndex];
                const gradient =
                  numColors === 1
                    ? color
                    : `linear-gradient(to bottom right, ${color}, ${nextColor})`;

                return (
                  <div
                    key={`circle-${index}`}
                    style={{
                      ...styles.colorCircle,
                      background: gradient,
                    }}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      <div style={styles.footer}>
        {/* This node is captured by html2canvas; a plain image keeps capture behavior deterministic. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/favicon.svg" alt="MoodColor Logo" style={styles.logo} />
        <div style={styles.brandNameFooter}>Made with MoodColor</div>
      </div>
    </div>
  );
};

export default ShareImageCard;
