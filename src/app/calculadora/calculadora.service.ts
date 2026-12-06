import { Injectable, signal } from '@angular/core';

type Operator = '+' | '-' | '*' | '/';

class CalculatorError extends Error {}

@Injectable({ providedIn: 'root' })
export class CalculadoraService {
  readonly display = signal('0');
  readonly expression = signal('');
  readonly error = signal<string | null>(null);

  private tokens: string[] = [];
  private currentInput = '';
  private isResult = false;

  inputDigit(digit: string): void {
    if (this.error() || this.isResult) {
      this.clear();
    }

    if (digit === '.') {
      if (!this.currentInput.includes('.')) {
        this.currentInput = this.currentInput
          ? `${this.currentInput}.`
          : '0.';
      }
    } else {
      this.currentInput =
        this.currentInput === '0' ? digit : `${this.currentInput}${digit}`;
    }

    this.display.set(this.currentInput);
    this.updateExpression();
  }

  setOperator(operator: Operator): void {
    if (this.error()) {
      return;
    }

    if (this.isResult) {
      this.currentInput = '';
      this.isResult = false;
    }

    if (this.currentInput) {
      this.tokens.push(this.currentInput);
      this.currentInput = '';
    } else if (this.tokens.length === 0) {
      this.tokens.push('0');
    }

    const lastToken = this.tokens[this.tokens.length - 1];
    if (this.isOperator(lastToken)) {
      this.tokens[this.tokens.length - 1] = operator;
    } else {
      this.tokens.push(operator);
    }

    this.display.set(this.tokens[this.tokens.length - 2] ?? '0');
    this.updateExpression();
  }

  calculate(): void {
    if (this.error()) {
      return;
    }

    const calculation = [...this.tokens];
    if (this.currentInput) {
      calculation.push(this.currentInput);
    }

    if (calculation.length === 0 || this.isOperator(calculation[calculation.length - 1])) {
      return;
    }

    try {
      const result = this.evaluate(calculation);
      this.currentInput = this.formatNumber(result);
      this.tokens = [this.currentInput];
      this.display.set(this.currentInput);
      this.expression.set('');
      this.isResult = true;
    } catch (error: unknown) {
      if (!(error instanceof CalculatorError)) {
        throw error;
      }
      this.error.set(error.message);
    }
  }

  backspace(): void {
    if (this.error()) {
      return;
    }

    if (this.isResult) {
      this.isResult = false;
    }

    if (!this.currentInput && this.tokens.length > 0) {
      const lastToken = this.tokens.pop();
      if (this.isOperator(lastToken)) {
        this.display.set(this.tokens[this.tokens.length - 1] ?? '0');
        this.updateExpression();
        return;
      }
      this.currentInput = lastToken ?? '';
    }

    if (this.currentInput) {
      this.currentInput =
        this.currentInput.length > 1 ? this.currentInput.slice(0, -1) : '0';
      this.display.set(this.currentInput);
      this.updateExpression();
    }
  }

  clear(): void {
    this.tokens = [];
    this.currentInput = '';
    this.isResult = false;
    this.display.set('0');
    this.expression.set('');
    this.error.set(null);
  }

  private evaluate(tokens: string[]): number {
    let position = 0;

    const parsePrimary = (): number => {
      const token = tokens[position];
      if (token === undefined || this.isOperator(token)) {
        throw new CalculatorError('Operación no válida');
      }
      position += 1;
      const number = Number(token);
      if (!Number.isFinite(number)) {
        throw new CalculatorError('Operación no válida');
      }
      return number;
    };

    const parseMultiplication = (): number => {
      let value = parsePrimary();
      while (tokens[position] === '*' || tokens[position] === '/') {
        const operator = tokens[position] as '*' | '/';
        position += 1;
        const next = parsePrimary();
        if (operator === '/' && next === 0) {
          throw new CalculatorError('No se puede dividir entre 0');
        }
        value = operator === '*' ? value * next : value / next;
        if (!Number.isFinite(value)) {
          throw new CalculatorError('Resultado fuera de rango');
        }
      }
      return value;
    };

    const parseAddition = (): number => {
      let value = parseMultiplication();
      while (tokens[position] === '+' || tokens[position] === '-') {
        const operator = tokens[position] as '+' | '-';
        position += 1;
        const next = parseMultiplication();
        value = operator === '+' ? value + next : value - next;
        if (!Number.isFinite(value)) {
          throw new CalculatorError('Resultado fuera de rango');
        }
      }
      return value;
    };

    const result = parseAddition();
    if (position !== tokens.length) {
      throw new CalculatorError('Operación no válida');
    }
    return result;
  }

  private formatNumber(value: number): string {
    return String(Number(value.toPrecision(12)));
  }

  private isOperator(token: string | undefined): token is Operator {
    return token === '+' || token === '-' || token === '*' || token === '/';
  }

  private updateExpression(): void {
    const tokens = [...this.tokens];
    if (this.currentInput) {
      tokens.push(this.currentInput);
    }
    this.expression.set(
      tokens.map((token) => ({ '*': '×', '/': '÷' })[token] ?? token).join(' '),
    );
  }
}
