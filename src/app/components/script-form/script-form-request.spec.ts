import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { createEmptyFormData } from '../../models/script-form.model';
import { ScriptImportService } from '../../services/script-import.service';
import { ScriptImportSessionService } from '../../services/script-import-session.service';
import { ScriptRequestSessionService } from '../../services/script-request-session.service';
import { ScriptStorageService } from '../../services/script-storage.service';
import { SqlGeneratorService } from '../../services/sql-generator.service';
import { parseScriptRequest } from '../../utils/script-request-parser';
import { ScriptFormComponent } from './script-form.component';

describe('ScriptFormComponent: pedido em texto', () => {
  let component: ScriptFormComponent;
  let storage: jasmine.SpyObj<ScriptStorageService>;
  let session: ScriptRequestSessionService;

  beforeEach(() => {
    storage = jasmine.createSpyObj<ScriptStorageService>('ScriptStorageService', [
      'getById',
      'getStorageStatus'
    ]);
    storage.getStorageStatus.and.returnValue(of({ available: false, configured: false }));
    TestBed.configureTestingModule({
      imports: [ScriptFormComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { queryParamMap: of(convertToParamMap({})) }
        },
        { provide: ScriptStorageService, useValue: storage },
        { provide: ScriptImportService, useValue: {} },
        { provide: ScriptImportSessionService, useValue: { consumePending: () => null } },
        ScriptRequestSessionService,
        SqlGeneratorService
      ]
    });
    component = TestBed.createComponent(ScriptFormComponent).componentInstance;
    session = TestBed.inject(ScriptRequestSessionService);
  });

  it('preenche o formulário e permite gerar após revisão', () => {
    const parsed = parseScriptRequest(
      'criar campo ATIVO na tabela PACIENTE tipo CHAR(1) comentário "Ativo" card 42'
    );
    if (!parsed.success) {
      fail('o pedido de teste deveria ser reconhecido');
      return;
    }
    session.setPending(parsed.form);
    component.ngOnInit();

    expect(component.form().tableName).toBe('PACIENTE');
    expect(component.hasUnsavedChanges()).toBeTrue();
    expect(component.storageMessage()).toContain('Formulário preenchido');
    component.generateScript();
    expect(component.generatedSql()).toContain('ALTER TABLE INFOSAUDE.PACIENTE ADD ATIVO CHAR(1)');
  });

  it('substitui a edição atual, limpa a prévia e trata o formulário como não salvo', () => {
    const loaded = createEmptyFormData();
    loaded.scriptType = 'MODULO_PROCESSO';
    storage.getById.and.returnValue(of({
      id: 99,
      formData: loaded,
      generatedSql: 'SQL anterior',
      fileName: 'anterior.sql',
      cardNumber: '',
      scriptType: 'MODULO_PROCESSO',
      tableName: null,
      userId: null,
      ownerName: null,
      createdAt: '',
      updatedAt: ''
    }));
    component.loadSavedScript(99);
    component.generatedSql.set('SQL anterior');
    component.showPreview.set(true);

    const parsed = parseScriptRequest('criar menu');
    if (!parsed.success) {
      fail('o pedido de teste deveria ser reconhecido');
      return;
    }
    session.setPending(parsed.form);
    component.ngOnInit();

    expect(component.form().scriptType).toBe('MODULO_PROCESSO');
    expect(component.savedScriptId()).toBeNull();
    expect(component.generatedSql()).toBe('');
    expect(component.showPreview()).toBeFalse();
    expect(component.hasUnsavedChanges()).toBeTrue();
    expect(session.consumePending()).toBeNull();
  });
});
