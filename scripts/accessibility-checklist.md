# NitiSetu Accessibility Testing Checklist

## WCAG 2.1 Level AA Compliance

### 1. Keyboard Navigation
- [ ] All interactive elements accessible via Tab key
- [ ] Tab order is logical and intuitive
- [ ] Enter key submits the form
- [ ] Escape key closes modals/dialogs (if any)
- [ ] No keyboard traps
- [ ] Focus indicators are visible on all interactive elements

### 2. Screen Reader Compatibility
- [ ] Page has proper heading hierarchy (h1, h2, h3)
- [ ] Form inputs have associated labels
- [ ] Error messages are announced
- [ ] Loading states are announced (aria-live)
- [ ] Button states are announced (aria-busy)
- [ ] Landmark regions are properly defined (header, main, footer)

### 3. Color Contrast
- [ ] Text on background meets 4.5:1 ratio (normal text)
- [ ] Large text meets 3:1 ratio
- [ ] Interactive elements meet 3:1 ratio
- [ ] Error messages are distinguishable without color alone
- [ ] Success messages are distinguishable without color alone

### 4. Visual Design
- [ ] Text can be resized up to 200% without loss of functionality
- [ ] No horizontal scrolling at 320px width
- [ ] Touch targets are at least 44x44 pixels
- [ ] Focus indicators are clearly visible
- [ ] Content reflows properly on mobile devices

### 5. Forms and Inputs
- [ ] All form fields have labels
- [ ] Required fields are indicated
- [ ] Error messages are specific and helpful
- [ ] Validation errors are associated with fields (aria-describedby)
- [ ] Character count is announced to screen readers

### 6. ARIA Attributes
- [ ] aria-label used where text labels aren't visible
- [ ] aria-describedby links errors to inputs
- [ ] aria-live regions for dynamic content
- [ ] aria-invalid for validation errors
- [ ] aria-busy for loading states
- [ ] role attributes used appropriately

### 7. Semantic HTML
- [ ] Proper use of heading tags (h1-h6)
- [ ] Lists use ul/ol/li tags
- [ ] Buttons use <button> element
- [ ] Links use <a> element
- [ ] Form uses <form> element
- [ ] Main content in <main> tag

## Testing Tools

### Automated Testing
1. **axe DevTools** (Browser Extension)
   - Install: https://www.deque.com/axe/devtools/
   - Run automated scan on all pages
   - Fix all critical and serious issues

2. **Lighthouse** (Chrome DevTools)
   - Run accessibility audit
   - Target score: 95+
   - Review and fix all issues

3. **WAVE** (Browser Extension)
   - Install: https://wave.webaim.org/extension/
   - Check for errors and alerts
   - Verify contrast ratios

### Manual Testing
1. **Keyboard Navigation**
   - Disconnect mouse
   - Navigate entire site using only keyboard
   - Verify all functionality is accessible

2. **Screen Reader Testing**
   - Windows: NVDA (free) or JAWS
   - Mac: VoiceOver (built-in)
   - Test all major user flows
   - Verify announcements are clear and helpful

3. **Zoom Testing**
   - Zoom to 200% in browser
   - Verify no content is cut off
   - Verify no horizontal scrolling

4. **Mobile Testing**
   - Test on actual mobile device
   - Verify touch targets are large enough
   - Verify text is readable without zooming

## Test Results

### Automated Test Results
```
[Paste results from axe, Lighthouse, WAVE here]
```

### Manual Test Results
```
[Document findings from manual testing here]
```

## Issues Found
| Issue | Severity | Status | Notes |
|-------|----------|--------|-------|
|       |          |        |       |

## Sign-off
- [ ] All critical issues resolved
- [ ] All serious issues resolved
- [ ] WCAG 2.1 Level AA compliance achieved
- [ ] Tested with keyboard only
- [ ] Tested with screen reader
- [ ] Ready for production
