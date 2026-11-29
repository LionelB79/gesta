package fr.gesta.resa.exception;

import fr.gesta.squelette.exception.BusinessRuleException;

import static fr.gesta.resa.ErrorConst.INVALID_SORT;

public class InvalidSortException extends BusinessRuleException {
    public InvalidSortException() {
        super("Tri possible uniquement sur : date de début, salle, état.", INVALID_SORT);
    }
}
