/* ============================================
   PHYSICAL UNIT CONVERTER - JAVASCRIPT ENGINE
   ============================================
   
   File: script.js
   Description: Conversion engine and UI controller for the Physical Unit Converter
   Usage: Link in HTML before closing body tag: <script src="script.js"></script>
   
   SUPPORTED CATEGORIES & UNITS:
   - Length: m, km, cm, mm, mi, ft, in, yd
   - Mass: kg, g, mg, lb, oz, slug
   - Time: s, min, h, day, year
   - Temperature: K, C, F (formula-based conversion)
   - Force: N, lbf, dyn, kgf
   - Energy: J, kJ, cal, kcal, eV, BTU, Wh
   - Pressure: Pa, kPa, bar, atm, psi, torr
   
   ============================================ */

/* ============================================
   CONVERSION ENGINE
   ============================================ */

// Unit definitions with conversion factors to base unit
// For linear conversions: value_in_base = value * factor
// For temperature: special handling required

const unitData = {
    length: {
        base: 'm',
        units: {
            m: { factor: 1, name: 'Meter (m)' },
            km: { factor: 1000, name: 'Kilometer (km)' },
            cm: { factor: 0.01, name: 'Centimeter (cm)' },
            mm: { factor: 0.001, name: 'Millimeter (mm)' },
            mi: { factor: 1609.344, name: 'Mile (mi)' },
            ft: { factor: 0.3048, name: 'Foot (ft)' },
            in: { factor: 0.0254, name: 'Inch (in)' },
            yd: { factor: 0.9144, name: 'Yard (yd)' }
        }
    },
    mass: {
        base: 'kg',
        units: {
            kg: { factor: 1, name: 'Kilogram (kg)' },
            g: { factor: 0.001, name: 'Gram (g)' },
            mg: { factor: 0.000001, name: 'Milligram (mg)' },
            lb: { factor: 0.45359237, name: 'Pound (lb)' },
            oz: { factor: 0.028349523125, name: 'Ounce (oz)' },
            slug: { factor: 14.593902937, name: 'Slug' }
        }
    },
    time: {
        base: 's',
        units: {
            s: { factor: 1, name: 'Second (s)' },
            min: { factor: 60, name: 'Minute (min)' },
            h: { factor: 3600, name: 'Hour (h)' },
            day: { factor: 86400, name: 'Day' },
            year: { factor: 31557600, name: 'Year (Julian)' }
        }
    },
    temperature: {
        base: 'K',
        units: {
            K: { name: 'Kelvin (K)' },
            C: { name: 'Celsius (°C)' },
            F: { name: 'Fahrenheit (°F)' }
        }
    },
    force: {
        base: 'N',
        units: {
            N: { factor: 1, name: 'Newton (N)' },
            lbf: { factor: 4.4482216152605, name: 'Pound-force (lbf)' },
            dyn: { factor: 0.00001, name: 'Dyne (dyn)' },
            kgf: { factor: 9.80665, name: 'Kilogram-force (kgf)' }
        }
    },
    energy: {
        base: 'J',
        units: {
            J: { factor: 1, name: 'Joule (J)' },
            kJ: { factor: 1000, name: 'Kilojoule (kJ)' },
            cal: { factor: 4.184, name: 'Calorie (cal)' },
            kcal: { factor: 4184, name: 'Kilocalorie (kcal)' },
            eV: { factor: 1.602176634e-19, name: 'Electronvolt (eV)' },
            BTU: { factor: 1055.05585262, name: 'British Thermal Unit (BTU)' },
            Wh: { factor: 3600, name: 'Watt-hour (Wh)' }
        }
    },
    pressure: {
        base: 'Pa',
        units: {
            Pa: { factor: 1, name: 'Pascal (Pa)' },
            kPa: { factor: 1000, name: 'Kilopascal (kPa)' },
            bar: { factor: 100000, name: 'Bar' },
            atm: { factor: 101325, name: 'Atmosphere (atm)' },
            psi: { factor: 6894.757293168, name: 'PSI' },
            torr: { factor: 133.322368421, name: 'Torr' }
        }
    }
};

/* ============================================
   CONVERSION FUNCTIONS
   ============================================ */

// Standard linear conversion (most units)
function convertLinear(value, fromUnit, toUnit, category) {
    const data = unitData[category];
    const fromFactor = data.units[fromUnit].factor;
    const toFactor = data.units[toUnit].factor;
    
    // Convert to base unit, then to target unit
    const baseValue = value * fromFactor;
    const result = baseValue / toFactor;
    
    return {
        value: result,
        formula: `${value} ${fromUnit} × (${fromFactor} / ${toFactor}) = ${result}`
    };
}

// Temperature conversion (offset + scale)
function convertTemperature(value, fromUnit, toUnit) {
    let kelvin;
    let formula;
    
    // Convert to Kelvin first
    switch (fromUnit) {
        case 'K':
            kelvin = value;
            formula = `${value} K`;
            break;
        case 'C':
            kelvin = value + 273.15;
            formula = `${value}°C + 273.15 = ${kelvin} K`;
            break;
        case 'F':
            kelvin = (value - 32) * 5/9 + 273.15;
            formula = `(${value}°F - 32) × 5/9 + 273.15 = ${kelvin} K`;
            break;
    }
    
    // Convert from Kelvin to target
    let result;
    switch (toUnit) {
        case 'K':
            result = kelvin;
            formula += ` → ${result} K`;
            break;
        case 'C':
            result = kelvin - 273.15;
            formula += ` → ${result}°C`;
            break;
        case 'F':
            result = (kelvin - 273.15) * 9/5 + 32;
            formula += ` → ${result}°F`;
            break;
    }
    
    return {
        value: result,
        formula: formula
    };
}

// Main conversion function
function convert(value, fromUnit, toUnit, category) {
    if (category === 'temperature') {
        return convertTemperature(value, fromUnit, toUnit);
    } else {
        return convertLinear(value, fromUnit, toUnit, category);
    }
}

// Format result with appropriate precision
function formatResult(value) {
    // Handle very large or very small numbers with scientific notation
    if (Math.abs(value) >= 1e10 || (Math.abs(value) < 1e-6 && value !== 0)) {
        return value.toExponential(6);
    }
    
    // Use toPrecision to avoid floating-point drift, then clean up
    const precise = Number(parseFloat(value.toPrecision(10)));
    
    // Format with appropriate decimal places
    if (Number.isInteger(precise)) {
        return precise.toString();
    }
    
    // Remove trailing zeros
    return parseFloat(precise.toFixed(10)).toString();
}

/* ============================================
   UI CONTROLLER
   ============================================ */

class ConverterUI {
    constructor() {
        // DOM Elements
        this.categorySelect = document.getElementById('category');
        this.sourceUnitSelect = document.getElementById('sourceUnit');
        this.targetUnitSelect = document.getElementById('targetUnit');
        this.inputField = document.getElementById('inputValue');
        this.convertBtn = document.getElementById('convertBtn');
        this.swapBtn = document.getElementById('swapBtn');
        this.resultValue = document.getElementById('resultValue');
        this.resultFormula = document.getElementById('resultFormula');
        this.resultSection = document.getElementById('resultSection');
        this.inputError = document.getElementById('inputError');
        this.themeToggle = document.getElementById('themeToggle');
        
        // State
        this.currentCategory = 'length';
        
        // Initialize
        this.init();
    }
    
    init() {
        this.populateUnits();
        this.setupEventListeners();
        this.loadTheme();
    }
    
    populateUnits() {
        const category = this.categorySelect.value;
        const units = unitData[category].units;
        
        // Clear existing options
        this.sourceUnitSelect.innerHTML = '';
        this.targetUnitSelect.innerHTML = '';
        
        // Populate dropdowns
        Object.entries(units).forEach(([key, data]) => {
            const option1 = document.createElement('option');
            option1.value = key;
            option1.textContent = data.name;
            this.sourceUnitSelect.appendChild(option1);
            
            const option2 = document.createElement('option');
            option2.value = key;
            option2.textContent = data.name;
            this.targetUnitSelect.appendChild(option2);
        });
        
        // Set default target to second option if available
        if (Object.keys(units).length > 1) {
            this.targetUnitSelect.selectedIndex = 1;
        }
    }
    
    setupEventListeners() {
        // Category change
        this.categorySelect.addEventListener('change', () => {
            this.currentCategory = this.categorySelect.value;
            this.populateUnits();
            this.clearResult();
        });
        
        // Convert button
        this.convertBtn.addEventListener('click', () => this.performConversion());
        
        // Swap button
        this.swapBtn.addEventListener('click', () => this.swapUnits());
        
        // Real-time conversion on input
        this.inputField.addEventListener('input', () => {
            if (this.inputField.value !== '') {
                this.performConversion();
            } else {
                this.clearResult();
            }
        });
        
        // Also convert on unit change if there's a value
        this.sourceUnitSelect.addEventListener('change', () => {
            if (this.inputField.value !== '') {
                this.performConversion();
            }
        });
        
        this.targetUnitSelect.addEventListener('change', () => {
            if (this.inputField.value !== '') {
                this.performConversion();
            }
        });
        
        // Enter key to convert
        this.inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performConversion();
            }
        });
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Keyboard shortcut for swap (Alt+S)
        document.addEventListener('keydown', (e) => {
            if (e.altKey && e.key === 's') {
                e.preventDefault();
                this.swapUnits();
            }
        });
    }
    
    validateInput() {
        const value = this.inputField.value.trim();
        
        if (value === '') {
            this.showError('Please enter a value');
            return null;
        }
        
        const numValue = parseFloat(value);
        
        if (isNaN(numValue)) {
            this.showError('Please enter a valid number');
            return null;
        }
        
        if (!isFinite(numValue)) {
            this.showError('Value is too large');
            return null;
        }
        
        // Temperature validation
        if (this.currentCategory === 'temperature') {
            const sourceUnit = this.sourceUnitSelect.value;
            if (sourceUnit === 'K' && numValue < 0) {
                this.showError('Kelvin cannot be negative (absolute zero is 0 K)');
                return null;
            }
            if (sourceUnit === 'C' && numValue < -273.15) {
                this.showError('Celsius cannot be below -273.15°C (absolute zero)');
                return null;
            }
            if (sourceUnit === 'F' && numValue < -459.67) {
                this.showError('Fahrenheit cannot be below -459.67°F (absolute zero)');
                return null;
            }
        }
        
        this.hideError();
        return numValue;
    }
    
    showError(message) {
        this.inputError.textContent = message;
        this.inputError.classList.add('visible');
        this.inputField.classList.add('error');
        this.inputField.setAttribute('aria-invalid', 'true');
    }
    
    hideError() {
        this.inputError.classList.remove('visible');
        this.inputField.classList.remove('error');
        this.inputField.setAttribute('aria-invalid', 'false');
    }
    
    performConversion() {
        const value = this.validateInput();
        
        if (value === null) {
            this.clearResult();
            return;
        }
        
        const fromUnit = this.sourceUnitSelect.value;
        const toUnit = this.targetUnitSelect.value;
        
        try {
            const result = convert(value, fromUnit, toUnit, this.currentCategory);
            this.displayResult(result, fromUnit, toUnit);
        } catch (error) {
            this.showError('Conversion error occurred');
            console.error(error);
        }
    }
    
    displayResult(result, fromUnit, toUnit) {
        const formattedValue = formatResult(result.value);
        const fromName = unitData[this.currentCategory].units[fromUnit].name.split(' ')[0];
        const toName = unitData[this.currentCategory].units[toUnit].name.split(' ')[0];
        
        this.resultValue.textContent = `${formattedValue} ${toName}`;
        this.resultFormula.textContent = result.formula;
        this.resultSection.classList.add('fade-in');
        
        // Remove animation class after it completes
        setTimeout(() => {
            this.resultSection.classList.remove('fade-in');
        }, 300);
    }
    
    clearResult() {
        this.resultValue.textContent = '—';
        this.resultFormula.textContent = '';
    }
    
    swapUnits() {
        const temp = this.sourceUnitSelect.value;
        this.sourceUnitSelect.value = this.targetUnitSelect.value;
        this.targetUnitSelect.value = temp;
        
        // Trigger conversion if there's a value
        if (this.inputField.value !== '') {
            this.performConversion();
        }
        
        // Visual feedback
        this.swapBtn.style.transform = 'rotate(180deg)';
        setTimeout(() => {
            this.swapBtn.style.transform = 'rotate(0deg)';
        }, 200);
    }
    
    // Theme Management
    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            this.setTheme('dark');
        } else {
            this.setTheme('light');
        }
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
    }
    
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const icon = this.themeToggle.querySelector('.theme-icon');
        const text = this.themeToggle.querySelector('.theme-text');
        
        if (theme === 'dark') {
            icon.textContent = '☀️';
            text.textContent = 'Light';
        } else {
            icon.textContent = '🌙';
            text.textContent = 'Dark';
        }
    }
}

/* ============================================
   INITIALIZATION
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    new ConverterUI();
});
