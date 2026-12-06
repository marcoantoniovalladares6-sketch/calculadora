import { CalculadoraService } from './calculadora.service';

describe('CalculadoraService', () => {
  let calculator: CalculadoraService;

  beforeEach(() => {
    calculator = new CalculadoraService();
  });

  it('respects multiplication precedence and continues from a result', () => {
    calculator.inputDigit('5');
    calculator.setOperator('+');
    calculator.inputDigit('3');
    calculator.setOperator('*');
    calculator.inputDigit('2');
    calculator.calculate();

    expect(calculator.display()).toBe('11');

    calculator.setOperator('+');
    calculator.inputDigit('4');
    calculator.calculate();
    expect(calculator.display()).toBe('15');
  });

  it('shows a division-by-zero error and recovers on digit input', () => {
    calculator.inputDigit('8');
    calculator.setOperator('/');
    calculator.inputDigit('0');
    calculator.calculate();

    expect(calculator.error()).toBe('No se puede dividir entre 0');

    calculator.inputDigit('7');
    expect(calculator.error()).toBeNull();
    expect(calculator.display()).toBe('7');
  });

  it('supports decimal input and backspace', () => {
    calculator.inputDigit('1');
    calculator.inputDigit('.');
    calculator.inputDigit('5');
    calculator.backspace();

    expect(calculator.display()).toBe('1.');
    calculator.inputDigit('2');
    calculator.calculate();
    expect(calculator.display()).toBe('1.2');
  });
});
