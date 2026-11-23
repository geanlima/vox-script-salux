import { createEmptyAddColumn, createEmptyFormData, ScriptFormData } from '../models/script-form.model';
import { requiresSize } from '../models/oracle-type.util';

export type ScriptRequestResult =
  | { success: true; form: ScriptFormData }
  | { success: false; error: string };

const columnRequest = /^(?:quero\s+)?(?:criar|adicionar)\s+(?:(?:um|uma|o|a)\s+)?(?:campo|coluna)\s+([a-z][a-z0-9_$#]*)\s+(?:na\s+tabela|em|na)\s+([a-z][a-z0-9_$#]*)\s+(?:do\s+tipo|tipo)\s+(varchar2|char|number|date|timestamp|clob|blob)(?:\s*\(\s*(\d+(?:\s*,\s*\d+)?)\s*\)|\s+(?:com\s+)?(?:tamanho|precis[aã]o)\s+(\d+(?:\s*,\s*\d+)?))?(?:\s+(?:com\s+)?coment[aá]rio\s+"([^"]+)")?(?:\s+(?:no\s+)?card\s+(\d+))?\.?$/i;
const menuRequest = /^(?:quero\s+)?criar\s+(?:(?:um|o)\s+)?(?:script\s+de\s+)?(?:menu|m[oó]dulo\s+processo)(?:\s+(?:com\s+)?processo\s+([a-z][a-z0-9_$#]*))?(?:\s+(?:no\s+)?m[oó]dulo\s+([a-z][a-z0-9_$#]*))?(?:\s+(?:com\s+)?descri[cç][aã]o\s+"([^"]+)")?(?:\s+(?:no\s+)?card\s+(\d+))?\.?$/i;

export function parseScriptRequest(request: string): ScriptRequestResult {
  const text = request.trim();
  const column = columnRequest.exec(text);
  if (column) {
    const type = column[3].toUpperCase();
    const size = (column[4] ?? column[5] ?? '').replace(/\s/g, '');
    if (size && !requiresSize(type)) {
      return { success: false, error: `O tipo ${type} não aceita tamanho neste formulário.` };
    }

    const form = createEmptyFormData();
    form.tableName = column[2].toUpperCase();
    form.cardNumber = column[7] ?? '';
    form.addColumns = [{
      ...createEmptyAddColumn(),
      name: column[1].toUpperCase(),
      dataTypeBase: type,
      dataTypeSize: size,
      comment: column[6]?.trim() ?? ''
    }];
    return { success: true, form };
  }

  const menu = menuRequest.exec(text);
  if (menu) {
    const form = createEmptyFormData();
    form.scriptType = 'MODULO_PROCESSO';
    form.mpProcesso = menu[1] ?? '';
    form.mpModulo = menu[2] ?? form.mpModulo;
    form.mpDescricao = menu[3]?.trim() ?? '';
    form.cardNumber = menu[4] ?? '';
    return { success: true, form };
  }

  return {
    success: false,
    error: 'Não reconheci o pedido. Use um dos exemplos abaixo e mantenha os dados na mesma ordem.'
  };
}
