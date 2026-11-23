import { SqlGeneratorService } from '../services/sql-generator.service';
import { parseScriptRequest } from './script-request-parser';

describe('parseScriptRequest', () => {
  const generator = new SqlGeneratorService();

  it('preenche e gera uma coluna no padrão existente', () => {
    const result = parseScriptRequest(
      'Quero criar o campo IN_ATIVO na tabela PACIENTE do tipo VARCHAR2(1) comentário "Indicador ativo" card 123'
    );
    expect(result.success).toBeTrue();
    if (!result.success) return;
    expect(result.form.addColumns[0].dataTypeSize).toBe('1');
    const generated = generator.generate(result.form);
    expect(generated.errors).toEqual([]);
    expect(generated.sql).toContain('ALTER TABLE INFOSAUDE.PACIENTE ADD IN_ATIVO VARCHAR2(1)');
    expect(generated.sql).toContain("COMMENT ON COLUMN INFOSAUDE.PACIENTE.IN_ATIVO IS 'Indicador ativo'");
  });

  it('aceita precisão numérica e não inventa tamanho quando ausente', () => {
    const number = parseScriptRequest('adicionar coluna VALOR em CONTA tipo NUMBER(10, 2)');
    const text = parseScriptRequest('criar campo NOME na tabela PACIENTE tipo VARCHAR2');
    expect(number.success && number.form.addColumns[0].dataTypeSize).toBe('10,2');
    expect(text.success && text.form.addColumns[0].dataTypeSize).toBe('');
    if (text.success) expect(generator.generate(text.form).errors.length).toBeGreaterThan(0);
  });

  it('preenche e gera o menu usando módulo processo', () => {
    const result = parseScriptRequest(
      'criar script de menu processo APUE001_T módulo Horizon descrição "Atendimento" card 123'
    );
    expect(result.success).toBeTrue();
    if (!result.success) return;
    expect(result.form.scriptType).toBe('MODULO_PROCESSO');
    const generated = generator.generate(result.form);
    expect(generated.errors).toEqual([]);
    expect(generated.sql.toUpperCase()).toContain('MODULO_PROCESSO');
    expect(generated.sql.toUpperCase()).toContain('GRUPO_ACESSO_PROCESSO');
    expect(generated.sql.toUpperCase()).toContain('FUNCIONARIO_PROCESSO');
    expect(generated.sql).toContain('APUE001_T');
  });

  it('permite começar um menu sem inventar processo ou descrição', () => {
    const result = parseScriptRequest('criar menu');
    expect(result.success).toBeTrue();
    if (!result.success) return;
    expect(result.form.mpModulo).toBe('Horizon');
    expect(result.form.mpProcesso).toBe('');
    expect(generator.generate(result.form).errors.length).toBeGreaterThan(0);
  });

  it('rejeita instruções não reconhecidas ou tamanho incompatível', () => {
    expect(parseScriptRequest('criar campo X na tabela T tipo DATE(10)').success).toBeFalse();
    expect(parseScriptRequest('criar campo X na tabela T tipo NUMBER not null').success).toBeFalse();
    expect(parseScriptRequest('criar menu e apagar tabela').success).toBeFalse();
    expect(parseScriptRequest('').success).toBeFalse();
  });
});
