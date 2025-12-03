/**
 * Raised Flooring Calculator
 * Professional estimation tool for raised flooring projects
 */

// DOM Elements
const elements = {
    // Mode toggles
    modeDimensionsBtn: document.getElementById('mode-dimensions'),
    modeAreaBtn: document.getElementById('mode-area'),
    
    // Input sections
    dimensionsInput: document.getElementById('dimensions-input'),
    areaInput: document.getElementById('area-input'),
    
    // Unit toggles
    unitButtons: document.querySelectorAll('.unit-btn'),
    lengthUnit: document.getElementById('length-unit'),
    widthUnit: document.getElementById('width-unit'),
    
    // Dimension inputs
    roomLength: document.getElementById('room-length'),
    roomWidth: document.getElementById('room-width'),
    
    // Area input
    totalArea: document.getElementById('total-area'),
    
    // Configuration inputs
    wastageSlider: document.getElementById('wastage-slider'),
    wastageInput: document.getElementById('wastage-input'),
    wastageValue: document.getElementById('wastage-value'),
    pedestalType: document.getElementById('pedestal-type'),
    
    // Price inputs
    panelPrice: document.getElementById('panel-price'),
    pedestalPrice: document.getElementById('pedestal-price'),
    
    // Display elements
    calculatedArea: document.getElementById('calculated-area'),
    
    // Result elements
    panelCount: document.getElementById('panel-count'),
    panelArea: document.getElementById('panel-area'),
    pedestalTotal: document.getElementById('pedestal-total'),
    pedestalDetails: document.getElementById('pedestal-details'),
    stringerCount: document.getElementById('stringer-count'),
    screwCount: document.getElementById('screw-count'),
    screwWeight: document.getElementById('screw-weight'),
    totalCost: document.getElementById('total-cost'),
    
    // Summary elements
    summaryArea: document.getElementById('summary-area'),
    summaryItems: document.getElementById('summary-items'),
    summaryWeight: document.getElementById('summary-weight'),
    
    // Buttons
    calculateBtn: document.getElementById('calculate-btn'),
    resetBtn: document.getElementById('reset-calc'),
    exportBtn: document.querySelector('.export-btn'),
    
    // Chart
    materialsChart: null
};

// Constants for calculations
const CONSTANTS = {
    PANEL_SIZE_MM: 600,
    PANEL_SIZE_M: 0.6,
    PANEL_AREA_M2: 0.36,
    PANELS_PER_M2: 2.77778, // 1 / 0.36
    
    PEDESTAL_FLAT_ONLY: 3.3,
    PEDESTAL_CROSS: 2.6,
    PEDESTAL_FLAT_MIXED: 0.7,
    
    STRINGERS_PER_M2: 5,
    SCREWS_PER_METER: 11,
    SCREWS_PER_KG: 125,
    
    METER_TO_FEET: 3.28084,
    FEET_TO_METER: 0.3048,
    SQ_FEET_TO_SQ_METER: 0.092903
};

// Application state
const state = {
    currentMode: 'dimensions',
    currentUnit: 'm',
    wastagePercentage: 10,
    calculatedResults: null
};

/**
 * Initialize the calculator
 */
function initCalculator() {
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Initialize event listeners
    setupEventListeners();
    
    // Initialize chart
    initChart();
    
    // Calculate initial values
    calculateRequirements();
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
    // Mode toggle
    elements.modeDimensionsBtn.addEventListener('click', () => switchMode('dimensions'));
    elements.modeAreaBtn.addEventListener('click', () => switchMode('area'));
    
    // Unit toggle
    elements.unitButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const unit = e.target.dataset.unit;
            switchUnit(unit);
        });
    });
    
    // Input changes
    elements.roomLength.addEventListener('input', handleDimensionChange);
    elements.roomWidth.addEventListener('input', handleDimensionChange);
    elements.totalArea.addEventListener('input', () => calculateRequirements());
    
    // Wastage controls
    elements.wastageSlider.addEventListener('input', (e) => {
        state.wastagePercentage = parseInt(e.target.value);
        elements.wastageInput.value = state.wastagePercentage;
        elements.wastageValue.textContent = `${state.wastagePercentage}%`;
        calculateRequirements();
    });
    
    elements.wastageInput.addEventListener('input', (e) => {
        let value = parseInt(e.target.value) || 0;
        value = Math.min(Math.max(value, 0), 50); // Clamp between 0 and 50
        state.wastagePercentage = value;
        elements.wastageSlider.value = value;
        elements.wastageValue.textContent = `${value}%`;
        calculateRequirements();
    });
    
    // Configuration changes
    elements.pedestalType.addEventListener('change', () => calculateRequirements());
    
    // Price changes
    elements.panelPrice.addEventListener('input', () => calculateRequirements());
    elements.pedestalPrice.addEventListener('input', () => calculateRequirements());
    
    // Action buttons
    elements.calculateBtn.addEventListener('click', () => calculateRequirements());
    elements.resetBtn.addEventListener('click', resetCalculator);
    elements.exportBtn.addEventListener('click', exportResults);
    
    // Real-time calculation on input changes
    ['input', 'change'].forEach(event => {
        elements.roomLength.addEventListener(event, () => calculateRequirements());
        elements.roomWidth.addEventListener(event, () => calculateRequirements());
    });
}

/**
 * Switch between calculation modes
 */
function switchMode(mode) {
    state.currentMode = mode;
    
    // Update active button
    elements.modeDimensionsBtn.classList.toggle('active', mode === 'dimensions');
    elements.modeAreaBtn.classList.toggle('active', mode === 'area');
    
    // Show/hide input sections
    elements.dimensionsInput.classList.toggle('active', mode === 'dimensions');
    elements.areaInput.classList.toggle('active', mode === 'area');
    
    // Calculate requirements
    calculateRequirements();
}

/**
 * Switch between measurement units
 */
function switchUnit(unit) {
    state.currentUnit = unit;
    
    // Update active button
    elements.unitButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.unit === unit);
    });
    
    // Update unit displays
    elements.lengthUnit.textContent = unit;
    elements.widthUnit.textContent = unit;
    
    // Convert values if needed
    if (state.currentMode === 'dimensions') {
        convertDimensions(unit);
    }
    
    // Calculate requirements
    calculateRequirements();
}

/**
 * Convert dimension values between units
 */
function convertDimensions(targetUnit) {
    if (targetUnit === state.currentUnit) return;
    
    const length = parseFloat(elements.roomLength.value) || 0;
    const width = parseFloat(elements.roomWidth.value) || 0;
    
    if (targetUnit === 'ft') {
        // Convert meters to feet
        elements.roomLength.value = (length * CONSTANTS.METER_TO_FEET).toFixed(2);
        elements.roomWidth.value = (width * CONSTANTS.METER_TO_FEET).toFixed(2);
    } else {
        // Convert feet to meters
        elements.roomLength.value = (length * CONSTANTS.FEET_TO_METER).toFixed(2);
        elements.roomWidth.value = (width * CONSTANTS.FEET_TO_METER).toFixed(2);
    }
}

/**
 * Handle dimension changes and update calculated area
 */
function handleDimensionChange() {
    if (state.currentMode !== 'dimensions') return;
    
    const length = parseFloat(elements.roomLength.value) || 0;
    const width = parseFloat(elements.roomWidth.value) || 0;
    
    let area;
    if (state.currentUnit === 'm') {
        area = length * width;
    } else {
        // Convert from feet to meters for area calculation
        const lengthM = length * CONSTANTS.FEET_TO_METER;
        const widthM = width * CONSTANTS.FEET_TO_METER;
        area = lengthM * widthM;
    }
    
    elements.calculatedArea.textContent = `${area.toFixed(2)} m²`;
}

/**
 * Calculate all requirements
 */
function calculateRequirements() {
    // Get area based on current mode
    let area;
    if (state.currentMode === 'dimensions') {
        const length = parseFloat(elements.roomLength.value) || 0;
        const width = parseFloat(elements.roomWidth.value) || 0;
        
        if (state.currentUnit === 'm') {
            area = length * width;
        } else {
            const lengthM = length * CONSTANTS.FEET_TO_METER;
            const widthM = width * CONSTANTS.FEET_TO_METER;
            area = lengthM * widthM;
        }
    } else {
        area = parseFloat(elements.totalArea.value) || 0;
    }
    
    // Store area in state
    state.area = area;
    
    // Calculate wastage multiplier
    const wastageMultiplier = 1 + (state.wastagePercentage / 100);
    const areaWithWastage = area * wastageMultiplier;
    
    // Calculate panel requirements
    const panelsNeeded = Math.ceil(areaWithWastage / CONSTANTS.PANEL_AREA_M2);
    const panelArea = panelsNeeded * CONSTANTS.PANEL_AREA_M2;
    
    // Calculate pedestal requirements
    let pedestalFlat, pedestalCross;
    const pedestalConfig = elements.pedestalType.value;
    
    if (pedestalConfig === 'flat') {
        pedestalFlat = Math.ceil(areaWithWastage * CONSTANTS.PEDESTAL_FLAT_ONLY);
        pedestalCross = 0;
    } else {
        pedestalCross = Math.ceil(areaWithWastage * CONSTANTS.PEDESTAL_CROSS);
        pedestalFlat = Math.ceil(areaWithWastage * CONSTANTS.PEDESTAL_FLAT_MIXED);
    }
    
    const totalPedestals = pedestalFlat + pedestalCross;
    
    // Calculate stringer requirements
    const stringersNeeded = Math.ceil(areaWithWastage * CONSTANTS.STRINGERS_PER_M2);
    
    // Calculate screw requirements
    const totalMeters = Math.sqrt(areaWithWastage) * 4; // Approximate perimeter
    const screwsNeeded = Math.ceil(totalMeters * CONSTANTS.SCREWS_PER_METER);
    const screwWeightKg = (screwsNeeded / CONSTANTS.SCREWS_PER_KG).toFixed(2);
    
    // Calculate cost estimate
    const panelPrice = parseFloat(elements.panelPrice.value) || 0;
    const pedestalPrice = parseFloat(elements.pedestalPrice.value) || 0;
    
    const panelCost = panelsNeeded * panelPrice;
    const pedestalCost = totalPedestals * pedestalPrice;
    const totalCost = panelCost + pedestalCost;
    
    // Store results in state
    state.calculatedResults = {
        area,
        areaWithWastage,
        panelsNeeded,
        panelArea,
        pedestalFlat,
        pedestalCross,
        totalPedestals,
        stringersNeeded,
        screwsNeeded,
        screwWeightKg,
        panelCost,
        pedestalCost,
        totalCost
    };
    
    // Update UI
    updateResults();
    updateSummary();
    updateChart();
}

/**
 * Update result displays
 */
function updateResults() {
    const r = state.calculatedResults;
    if (!r) return;
    
    // Update panel results
    elements.panelCount.textContent = r.panelsNeeded;
    elements.panelArea.textContent = r.panelArea.toFixed(2);
    
    // Update pedestal results
    elements.pedestalTotal.textContent = r.totalPedestals;
    
    // Update pedestal details
    let pedestalHtml = '';
    if (r.pedestalCross > 0) {
        pedestalHtml += `
            <div class="subgroup-item">
                <span class="label">Cross Pedestals:</span>
                <span class="value">${r.pedestalCross} pcs</span>
            </div>
        `;
    }
    pedestalHtml += `
        <div class="subgroup-item">
            <span class="label">Flat Pedestals:</span>
            <span class="value">${r.pedestalFlat} pcs</span>
        </div>
    `;
    elements.pedestalDetails.innerHTML = pedestalHtml;
    
    // Update stringer results
    elements.stringerCount.textContent = r.stringersNeeded;
    
    // Update screw results
    elements.screwCount.textContent = r.screwsNeeded;
    elements.screwWeight.textContent = r.screwWeightKg;
    
    // Update cost
    elements.totalCost.textContent = `₹ ${r.totalCost.toLocaleString('en-IN')}`;
}

/**
 * Update summary section
 */
function updateSummary() {
    const r = state.calculatedResults;
    if (!r) return;
    
    elements.summaryArea.textContent = `${r.area.toFixed(2)} m²`;
    
    const totalItems = r.panelsNeeded + r.totalPedestals + r.stringersNeeded;
    elements.summaryItems.textContent = totalItems.toLocaleString('en-IN');
    
    elements.summaryWeight.textContent = r.screwWeightKg;
}

/**
 * Initialize the chart
 */
function initChart() {
    const ctx = document.getElementById('materialsChart').getContext('2d');
    
    elements.materialsChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Panels', 'Pedestals', 'Stringers', 'Screws'],
            datasets: [{
                data: [0, 0, 0, 0],
                backgroundColor: [
                    '#3b82f6', // Blue
                    '#10b981', // Green
                    '#f59e0b', // Amber
                    '#ef4444'  // Red
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            return `${label}: ${value} pcs`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
    
    updateLegend();
}

/**
 * Update the chart with current data
 */
function updateChart() {
    const r = state.calculatedResults;
    if (!r || !elements.materialsChart) return;
    
    elements.materialsChart.data.datasets[0].data = [
        r.panelsNeeded,
        r.totalPedestals,
        r.stringersNeeded,
        r.screwsNeeded
    ];
    
    elements.materialsChart.update();
    updateLegend();
}

/**
 * Update the chart legend
 */
function updateLegend() {
    const r = state.calculatedResults;
    if (!r) return;
    
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
    const labels = ['Panels', 'Pedestals', 'Stringers', 'Screws'];
    const values = [
        r.panelsNeeded,
        r.totalPedestals,
        r.stringersNeeded,
        r.screwsNeeded
    ];
    
    let legendHtml = '';
    labels.forEach((label, index) => {
        legendHtml += `
            <div class="legend-item">
                <div class="legend-color" style="background-color: ${colors[index]}"></div>
                <span class="legend-label">${label}</span>
                <span class="legend-value">${values[index]} pcs</span>
            </div>
        `;
    });
    
    document.getElementById('materialsLegend').innerHTML = legendHtml;
}

/**
 * Reset calculator to default values
 */
function resetCalculator() {
    // Reset dimension inputs
    elements.roomLength.value = '5';
    elements.roomWidth.value = '4';
    
    // Reset area input
    elements.totalArea.value = '20';
    
    // Reset wastage
    state.wastagePercentage = 10;
    elements.wastageSlider.value = '10';
    elements.wastageInput.value = '10';
    elements.wastageValue.textContent = '10%';
    
    // Reset pedestal type
    elements.pedestalType.value = 'flat';
    
    // Reset prices
    elements.panelPrice.value = '1200';
    elements.pedestalPrice.value = '85';
    
    // Reset to dimensions mode
    switchMode('dimensions');
    
    // Reset unit to meters
    switchUnit('m');
    
    // Recalculate
    calculateRequirements();
}

/**
 * Export results as a text file
 */
function exportResults() {
    const r = state.calculatedResults;
    if (!r) {
        alert('Please calculate requirements first.');
        return;
    }
    
    const date = new Date().toLocaleDateString();
    const time = new Date().toLocaleTimeString();
    
    const content = `
RAISED FLOORING CALCULATION REPORT
===================================
Generated: ${date} at ${time}

PROJECT SUMMARY
---------------
Total Area: ${r.area.toFixed(2)} m²
Area with Wastage (${state.wastagePercentage}%): ${r.areaWithWastage.toFixed(2)} m²

MATERIAL REQUIREMENTS
---------------------
1. FLOORING PANELS
   Quantity: ${r.panelsNeeded} pcs
   Area Covered: ${r.panelArea.toFixed(2)} m²
   Panels per m²: ${CONSTANTS.PANELS_PER_M2.toFixed(2)} pcs

2. PEDESTALS (${elements.pedestalType.value === 'flat' ? 'Flat Only' : 'Cross & Flat'})
   Total: ${r.totalPedestals} pcs
   ${r.pedestalCross > 0 ? `   Cross Pedestals: ${r.pedestalCross} pcs\n   Flat Pedestals: ${r.pedestalFlat} pcs` : `   Flat Pedestals: ${r.pedestalFlat} pcs`}
   Pedestals per m²: ${elements.pedestalType.value === 'flat' ? CONSTANTS.PEDESTAL_FLAT_ONLY.toFixed(1) : (CONSTANTS.PEDESTAL_CROSS + CONSTANTS.PEDESTAL_FLAT_MIXED).toFixed(1)} pcs

3. STRINGERS
   Total: ${r.stringersNeeded} pcs
   Stringers per m²: ${CONSTANTS.STRINGERS_PER_M2} pcs

4. SCREWS
   Total: ${r.screwsNeeded} pcs
   Weight: ${r.screwWeightKg} kg
   Screws per meter: ${CONSTANTS.SCREWS_PER_METER} pcs
   Screws per kg: ${CONSTANTS.SCREWS_PER_KG} pcs

COST ESTIMATE
-------------
Panel Cost (${r.panelsNeeded} × ₹${elements.panelPrice.value}): ₹ ${r.panelCost.toLocaleString('en-IN')}
Pedestal Cost (${r.totalPedestals} × ₹${elements.pedestalPrice.value}): ₹ ${r.pedestalCost.toLocaleString('en-IN')}
TOTAL ESTIMATED COST: ₹ ${r.totalCost.toLocaleString('en-IN')}

NOTES
-----
- Panel Size: 600mm × 600mm (0.36 m² each)
- Wastage included: ${state.wastagePercentage}%
- All quantities are rounded up to nearest whole unit
- Prices are estimates only

===================================
END OF REPORT
    `.trim();
    
    // Create download link
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `raised-flooring-estimate-${date.replace(/\//g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * Initialize calculator when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', initCalculator);

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl + Enter to calculate
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        calculateRequirements();
    }
    
    // Ctrl + R to reset
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        resetCalculator();
    }
    
    // Ctrl + E to export
    if (e.ctrlKey && e.key === 'e') {
        e.preventDefault();
        exportResults();
    }
});