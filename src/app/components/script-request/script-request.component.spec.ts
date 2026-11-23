import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ScriptRequestSessionService } from '../../services/script-request-session.service';
import { ScriptRequestComponent } from './script-request.component';

describe('ScriptRequestComponent', () => {
  let component: ScriptRequestComponent;
  let session: ScriptRequestSessionService;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      imports: [ScriptRequestComponent],
      providers: [
        ScriptRequestSessionService,
        { provide: Router, useValue: router }
      ]
    });
    component = TestBed.createComponent(ScriptRequestComponent).componentInstance;
    session = TestBed.inject(ScriptRequestSessionService);
  });

  it('grava o formulário e abre o cadastro quando o pedido é reconhecido', () => {
    component.requestText = 'criar campo ATIVO na tabela PACIENTE tipo CHAR(1) comentário "Ativo" card 42';
    component.submit();

    const pending = session.consumePending();
    expect(pending?.tableName).toBe('PACIENTE');
    expect(pending?.cardNumber).toBe('42');
    expect(pending?.addColumns[0].name).toBe('ATIVO');
    expect(router.navigate).toHaveBeenCalledWith(['/']);
    expect(component.requestError()).toBe('');
  });

  it('permanece na tela quando o pedido não é reconhecido', () => {
    component.requestText = 'criar qualquer coisa';
    component.submit();

    expect(component.requestError()).toBeTruthy();
    expect(session.consumePending()).toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
