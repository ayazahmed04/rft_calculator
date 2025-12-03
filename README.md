RAISED FLOORING CALCULATOR
==========================

A professional estimation tool for raised flooring projects that calculates materials required including panels, pedestals, stringers, and screws.

FEATURES:
---------
1. Dual Calculation Modes:
   - By Room Dimensions (Length × Width)
   - By Total Area (Direct m² input)

2. Material Calculations:
   - Flooring Panels (600mm × 600mm)
   - Pedestals (Flat only or Cross & Flat configurations)
   - Stringers (5 per m²)
   - Screws (11 per meter, 125 per kg)

3. Additional Features:
   - Wastage percentage adjustment (0-50%)
   - Unit conversion (Meters ↔ Feet)
   - Cost estimation with price inputs
   - Visual chart of material distribution
   - Export results as text file
   - Responsive design for all devices

CALCULATION FORMULAS:
---------------------
1. Panels:
   - Panel Area = 0.6m × 0.6m = 0.36 m²
   - Panels/m² = 1 ÷ 0.36 = 2.78 pcs

2. Pedestals:
   - Flat Only: 3.3 pcs/m²
   - Cross & Flat: 2.6 cross + 0.7 flat = 3.3 pcs/m²

3. Stringers:
   - Standard: 5 pcs/m²

4. Screws:
   - 11 screws per meter of perimeter
   - 125 screws = 1 kg

FILE STRUCTURE:
---------------
raised-floor-calculator/
├── index.html      - Main HTML file
├── style.css       - All styles and responsive design
├── script.js       - All JavaScript logic and calculations
└── README.txt      - This file

HOW TO USE:
-----------
1. Open index.html in a web browser
2. Choose calculation mode (Dimensions or Area)
3. Enter your measurements
4. Configure wastage percentage
5. Select pedestal type
6. Click "Calculate Requirements"
7. View results and adjust prices for cost estimate
8. Export results if needed

KEYBOARD SHORTCUTS:
-------------------
Ctrl + Enter  → Calculate
Ctrl + R      → Reset calculator
Ctrl + E      → Export results

TECHNOLOGIES USED:
------------------
- HTML5
- CSS3 (with CSS Variables for theming)
- Vanilla JavaScript
- Chart.js for data visualization
- Font Awesome for icons

CREDITS:
--------
Created as a professional tool for raised flooring estimation.
All calculations are estimates and should be verified by professionals.

LICENSE:
--------
Free to use for personal and commercial projects.