#!/usr/bin/env python3
"""
Script to enhance all calculator forms with keyboard shortcuts, history, and accessibility.
This applies the pattern from compound-interest-form.tsx to all remaining forms.
"""

import os
import re

# Calculator configurations
CALCULATORS = [
    {"file": "roi-calculator-form.tsx", "name": "roi", "title": "ROI Calculator"},
    {"file": "dividend-yield-calculator-form.tsx", "name": "dividend-yield", "title": "Dividend Yield Calculator"},
    {"file": "pe-ratio-calculator-form.tsx", "name": "pe-ratio", "title": "P/E Ratio Calculator"},
    {"file": "kelly-calculator-form.tsx", "name": "kelly-criterion", "title": "Kelly Criterion Calculator"},
    {"file": "position-sizing-form.tsx", "name": "position-sizing", "title": "Position Sizing Calculator"},
    {"file": "var-calculator-form.tsx", "name": "value-at-risk", "title": "Value at Risk Calculator"},
    {"file": "k401-growth-calculator-form.tsx", "name": "401k-growth", "title": "401(k) Growth Calculator"},
    {"file": "retirement-readiness-form.tsx", "name": "retirement-readiness", "title": "Retirement Readiness Calculator"},
    {"file": "capital-gains-calculator-form.tsx", "name": "capital-gains", "title": "Capital Gains Calculator"},
    {"file": "net-profit-tax-form.tsx", "name": "net-profit-tax", "title": "Net Profit Tax Calculator"},
    {"file": "staking-yield-calculator-form.tsx", "name": "staking-yield", "title": "Staking Yield Calculator"},
    {"file": "mining-profitability-form.tsx", "name": "mining-profitability", "title": "Mining Profitability Calculator"},
]

IMPORTS_TO_ADD = '''import { useEffect, useRef } from "react"; // Add to existing import
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";'''

def add_imports(content):
    """Add necessary imports to the file"""
    # Add useEffect and useRef to existing React import
    content = content.replace(
        'import { useState, type ChangeEvent } from "react";',
        'import { useState, useEffect, useRef, type ChangeEvent } from "react";'
    )
    
    # Add new imports after existing imports
    import_section_end = content.find('export function')
    if import_section_end > 0:
        before = content[:import_section_end]
        after = content[import_section_end:]
        
        # Add the new imports
        new_imports = '''import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

'''
        content = before + new_imports + after
    
    return content

def add_hooks_and_handlers(content, calc_name):
    """Add hooks, formRef, and handler functions"""
    # Find the component function start
    func_start = content.find('export function')
    if func_start < 0:
        return content
    
    # Find where state declarations start
    state_start = content.find('const [', func_start)
    if state_start < 0:
        return content
    
    # Insert formRef and hooks before first state
    hooks_code = f'''  const formRef = useRef<HTMLFormElement>(null);
  const {{ history, saveCalculation, loadCalculation, deleteCalculation, clearHistory }} = useCalculationHistory("{calc_name}");
  
  '''
    
    content = content[:state_start] + hooks_code + content[state_start:]
    
    return content

def add_keyboard_shortcuts(content):
    """Add keyboard shortcuts setup"""
    # Find after error state declaration
    pattern = r'(const \[error, setError\] = useState<string \| null>\(null\);)'
    replacement = r'''\1
  
  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];
  useKeyboardShortcuts(shortcuts);'''
    
    content = re.sub(pattern, replacement, content)
    return content

def add_toolbar(content, title):
    """Add toolbar with shortcuts and history buttons"""
    # Find the return statement and first div
    pattern = r'(return \(\s+<div className={cn\("space-y-6", className\)}>)'
    replacement = f'''\1
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">{title}</h2>
        <div className="flex gap-2">
          <KeyboardShortcutsHelp shortcuts={{shortcuts}} />
          <CalculationHistorySidebar history={{history}} onLoad={{handleLoadCalculation}} onDelete={{deleteCalculation}} onClear={{clearHistory}} />
        </div>
      </div>
'''
    
    content = re.sub(pattern, replacement, content)
    return content

def add_form_ref(content):
    """Add ref to form element"""
    content = content.replace(
        '<form onSubmit={handleSubmit}',
        '<form ref={formRef} onSubmit={handleSubmit}'
    )
    return content

def add_aria_roles(content):
    """Add ARIA roles to error and result divs"""
    # Add role="alert" to error div
    content = content.replace(
        '{error && (\n        <div className="rounded-2xl',
        '{error && (\n        <div role="alert" className="rounded-2xl'
    )
    
    # Add role="region" to result div
    content = content.replace(
        '{result && (\n        <div className="space-y-4">',
        '{result && (\n        <div role="region" aria-label="Calculation results" className="space-y-4">'
    )
    
    return content

def process_calculator(calc_config, base_path):
    """Process a single calculator file"""
    filepath = os.path.join(base_path, calc_config["file"])
    
    if not os.path.exists(filepath):
        print(f"❌ File not found: {filepath}")
        return False
    
    print(f"Processing {calc_config['file']}...")
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Apply transformations
    content = add_imports(content)
    content = add_hooks_and_handlers(content, calc_config["name"])
    content = add_keyboard_shortcuts(content)
    content = add_toolbar(content, calc_config["title"])
    content = add_form_ref(content)
    content = add_aria_roles(content)
    
    # Write back
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"✅ Enhanced {calc_config['file']}")
    return True

def main():
    base_path = "c:/Users/carte/inv101/apps/web/components/calculators"
    
    print("🚀 Starting calculator enhancement process...")
    print(f"📁 Base path: {base_path}\n")
    
    success_count = 0
    for calc in CALCULATORS:
        if process_calculator(calc, base_path):
            success_count += 1
    
    print(f"\n✨ Complete! Enhanced {success_count}/{len(CALCULATORS)} calculators")

if __name__ == "__main__":
    main()
