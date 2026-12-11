# Input Tags — champ de saisie libre à valeurs multiples

Composant codé pour [weweb.io](https://www.weweb.io/). L'utilisateur tape un texte, le valide, il
devient une puce dans le champ. La valeur du composant est un tableau de chaînes, par exemple
`["François", "Mathieu"]`. Pas de liste d'options, pas de menu déroulant.

## Commandes

- Installer : `npm i`
- Servir en local : `npm run serve --port=[PORT]`, puis ajouter l'élément depuis la fenêtre
  développeur de l'éditeur WeWeb.
- Vérifier le build : `npm run build -- --name=ww-input-tags --type=wwobject`
  (avec npm ≥ 7, les arguments doivent suivre `--` : `npm run build --name=…` échoue sur
  `arg 'name="name"' not specified` ; le CLI 3.8.17 exige aussi `--type`).
- Tester hors WeWeb : ouvrir `preview.html` dans un navigateur (copie du composant avec un `wwLib`
  simulé ; à tenir alignée sur `src/wwElement.vue`).

## Comportement

- **Validation de la saisie en cours** : touche Entrée, séparateur (virgule ou point-virgule par
  défaut), perte de focus. Le texte est nettoyé (`trim`) ; il est ignoré s'il est vide, s'il est
  déjà présent (comparaison insensible à la casse, sauf si *Allow duplicates* est actif) ou si
  *Max items* est atteint.
- **Coller** un texte contenant des séparateurs ou des retours à la ligne crée plusieurs puces.
- **Retour arrière** dans un input vide : retire la dernière puce.
- Chaque puce a un **bouton de retrait** (`button`, `aria-label`, accessible au clavier).
- **Entrée ne soumet jamais** un formulaire parent, même quand l'input est vide.
- Un clic n'importe où dans le champ donne le focus à l'input.
- **Read only / Disabled** : pas de saisie, pas de retrait, boutons de retrait masqués.
- Dans l'éditeur, en mode édition, le champ est inerte ; il réagit en mode aperçu.

## Propriétés

Toutes sont bindables et réactives en direct dans l'éditeur.

### Réglages

| Propriété | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `initialValue` | Array | `[]` | Valeur initiale. Toute valeur qui n'est pas un tableau (`""`, `null`, `undefined`, une chaîne) vaut `[]`. Les nombres et booléens sont convertis en chaînes, les autres entrées écartées, les chaînes vides retirées. |
| `placeholder` | Text traduisible | `""` | Texte de l'input tant qu'il n'y a aucune puce ; il disparaît dès la première. |
| `removeLabel` | Text traduisible | `Remove` / `Retirer` | Libellé accessible du bouton de retrait ; le texte de la puce est ajouté à la suite. |
| `separators` | Text | `,;` | Chaque caractère est un séparateur (les espaces sont ignorés). Lier un tableau (`[" ", "\|"]`) pour un espace ou un séparateur de plusieurs caractères. Vide : Entrée et perte de focus seulement. |
| `maxItems` | Number | `0` | Nombre maximal de puces ; `0` ou vide : sans limite. Une valeur initiale plus longue n'est pas tronquée, seuls les ajouts sont bloqués. |
| `allowDuplicates` | OnOff | `false` | Accepte un texte déjà présent. |
| `readonly` | OnOff | `false` | Lecture seule. |
| `disabled` | OnOff | `false` | Champ désactivé. |
| `required` | OnOff | `false` | Déclaratif : pose `aria-required` sur l'input. Le composant ne s'enregistre pas dans un Form Container WeWeb ; la validation se fait dans le workflow. |

### Styles

Passés au rendu par le hook `css()` sous forme de variables CSS (`--it-*`) ; tous acceptent les
states et les breakpoints.

| Propriété | Défaut | Variable |
| --- | --- | --- |
| `fontSize` | `14px` | `--it-font-size` |
| `textColor` | `#1a1a1a` | `--it-text-color` |
| `backgroundColor` | `#ffffff` | `--it-bg-color` |
| `placeholderColor` | `#9ca3af` | `--it-placeholder-color` |
| `borderColor` | `#d1d5db` | `--it-border-color` |
| `borderWidth` | `1px` | `--it-border-width` |
| `borderRadius` | `6px` | `--it-border-radius` |
| `padding` (texte, raccourci CSS) | `4px 8px` | `--it-padding` |
| `gap` | `6px` | `--it-gap` |
| `tagBackgroundColor` | `#e5e7eb` | `--it-tag-bg-color` |
| `tagTextColor` | `#1a1a1a` | `--it-tag-text-color` |
| `tagBorderRadius` | `4px` | `--it-tag-border-radius` |
| `tagPadding` (texte, raccourci CSS) | `2px 6px` | `--it-tag-padding` |
| `tagRemoveIconSize` | `10px` | `--it-tag-remove-size` |
| `tagRemoveIconColor` | `#6b7280` | `--it-tag-remove-color` |

La police, la graisse et l'interlettrage sont hérités : ils se règlent avec la section Typography
native de WeWeb. La racine n'a ni largeur ni hauteur figées.

`padding` et `gap` s'appliquent à un conteneur interne (`.it-field`), pas à la racine : le padding
de la racine appartient à la section Spacing native de WeWeb, qui l'emporte sur la feuille de style
du composant. Les deux s'additionnent ; laisser le padding natif à 0 pour ne régler que celui-ci.

### States

| State | Sélecteur | Actif quand |
| --- | --- | --- |
| `filled` | `&.filled` | au moins une puce |
| `readonly` | `&.readonly` | `readonly` actif |
| `focus` | `&:focus-within` | l'input ou un bouton de retrait a le focus |

## Variable de composant

| Variable | Type | Contenu |
| --- | --- | --- |
| `value` | array | Les puces, dans l'ordre de saisie : `["François", "Mathieu"]`. |

## Triggers

| Trigger | `event` | Déclenché |
| --- | --- | --- |
| `change` (par défaut) | `{ value: [...] }` | à chaque ajout ou retrait fait par l'utilisateur. Un collage qui crée plusieurs puces n'en émet qu'un. |
| `add` | `{ value: [...], added: "…" }` | une fois par puce ajoutée. |
| `remove` | `{ value: [...], removed: "…" }` | à chaque retrait. |
| `focus` | — | l'input prend le focus. |
| `blur` | — | l'input perd le focus (après validation de la saisie en cours). |

**Aucun trigger n'est émis** quand la valeur change de l'extérieur : changement de `initialValue`,
actions *Set value* et *Reset value*. C'est voulu : le workflow « On change » écrit la variable
liée à `initialValue`, une réémission bouclerait.

## Actions

| Action | Argument | Effet |
| --- | --- | --- |
| *Reset value* | — | Revient à `initialValue` et vide la saisie en cours. |
| *Set value* | `value` (tableau) | Remplace les puces (même normalisation que `initialValue`) et vide la saisie en cours. |
| *Focus element* | — | Donne le focus à l'input. |

## Valeur initiale réactive

Si `initialValue` change de l'extérieur — y compris un retour à `""` ou `[]` — le composant se
réaligne et vide la saisie en cours, sans émettre `change`. La comparaison porte sur le contenu
normalisé, pas sur la référence du tableau : une formule liée qui rend un nouveau tableau au contenu
identique ne vide pas la saisie.

Même règle pour l'écho du câblage : quand le workflow « On change » réécrit dans la variable liée la
valeur que le composant vient d'émettre, `initialValue` rejoint la valeur courante — rien n'est
réaligné et le texte tapé entre-temps est conservé.

## Exemple de câblage — critère « intervenant » d'une modale de filtres

Le composant est placé dans une liste répétée de critères ; chaque élément porte sa recherche dans
`recherche`. Le back fait un `LIKE` par entrée, combinées en OU.

1. **Initial value** → lier à la formule :

   ```
   context.item.data.recherche
   ```

   Tant que le critère n'a pas de recherche (`""`, `null`), le champ est vide.

2. **Workflow « On change »** sur le composant → action *Change variable value* sur la variable
   liée, avec pour valeur :

   ```
   event.value
   ```

   Quand la liste répétée est portée par une seule variable tableau (ici `filtres`), écrire le
   tableau entier avec la ligne courante remplacée — même principe que le guide WeWeb
   « Updating and resetting inputs in repeating lists » :

   ```javascript
   return variables['filtres'].map((critere, index) =>
     index === context.item.index ? { ...critere, recherche: event.value } : critere
   )
   ```

3. La variable écrite revient par `initialValue` avec le même contenu : le composant ne réémet rien,
   il n'y a pas de boucle.

4. **Réinitialiser les filtres** : remettre `recherche` à `[]` (ou `""`) dans la variable ; le champ
   se vide tout seul.

5. **Envoi au back** : passer `recherche` tel quel (`["François", "Mathieu"]`).
