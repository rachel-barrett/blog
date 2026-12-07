---
title: "Recursive Tuples"
date: 2026-03-06T14:45:48Z
updated: 2026-04-07T19:25:39Z
description: "Haskell does not expose the recursive structure of tuples; for each natural number n (up to a certain limit which happens to be 62), Haskell provides a data…"
categories: ["computer-science", "functional-programming", "linguistics"]
wpTags: ["generic", "hlist", "recursive", "tuple"]
wpId: 1381
---

_Started 2021-04_

Haskell does not expose the recursive structure of tuples; for each natural number `n` (up to a certain limit which happens to be 62), Haskell provides a data type for a tuple of size `n`[^1], but there is nothing that relates a tuple of size `n` to a tuple of size `n-1`. I think there's a potentially neater way to define tuples, and in fact it is already suggested by Haskell's current notation!

<!--more-->

## The Definition

Instead of treating `(,)` as special notation for a tuple data constructor, interpret it as like ordinary Haskell that defines an infix operator `,`, analogous to the way `(:)` defines an infix operator `:` for constructing lists. The only thing that's special about the tuple infix operator is that there is a corresponding infix type constructor which uses the same notation (`a,b :: A,B` given `a :: A` and `b :: B`). (If you know about HLists in generic programming, this is like the HList HCons operator, though without the HNil constructor that is part of HLists.)

As with any infix operator it makes sense to define left or right associativity so that brackets are not always needed. It may seem an arbitrary choice between left and right associativity, but actually there are significant differences which will become clear later; for now I'm going to use left-associativity and we'll think about whether this was the right choice [later](#left-associativity-vs-right-associativity). With left-associativity now in place, we automatically get an interpretation for ordinary tuple notation of any size e.g.

```
(a, b, c, d) = (((a, b), c), d) :: (A, B, C, D)
```

Note how in this definition of tuples, brackets are not intrinsic to tuple notation, but rather serve the same purpose as they do everywhere else in code - which is to set precedence. (Contrast this with Haskell where `(a, b, c, d)` is just syntactic sugar that gets translated by the compiler to `(,,,) a b c d`). The ability to set precedence with brackets is still important within tuples since `,` is not an associative operator; sometimes we could want to group items into tuples differently as in say `((a, b), (c, d))`.

## The Advantages

There are a few advantages of defining tuples in this way. Firstly, as we've already seen, it ties in nicely with existing Haskell syntax. Secondly, it doesn't set an arbitrary limit to how large tuples can be. And thirdly, with n-tuples defined in terms of (n-1)-tuples, functions acting on n-tuples can be defined recursively in terms of their analog acting on (n-1)-tuples, which makes some generic programming with tuples much more natural.

### curry_n

Take `curry_n` for example[^2], the function that curries a function on an n-tuple:

```
curry_n :: ((a1, ..., an) -> b) -> a1 -> ... -> an -> b
```

With tuples defined as above we get the beautifully simple recursive relationship:

```
curry_n = curry_n-1 . curry
```

with the base case:

```
curry_1 = id -- (so curry_2 is a synonym for curry)
```

In Template Haskell (a meta-programming extension for Haskell), this can be written as[^3]:

```
curryN :: Int -> Q Exp
curryN 1 = [| id |]
curryN n = [| $(curryN (n-1)) . curry |]
```

The same recursive relationship applies for `uncurry_n` with `uncurry` as the base case: `uncurry_n = uncurry_n-1 . uncurry`.[^4]

## Left-associativity vs Right-associativity

Had we chosen right-associativity for `,`, the recursive relationships for `curry_n` and `uncurry_n` would have looked a bit more complicated - we would have had `curry_n = ((.) curry_n-1) . curry` - not terrible but not as nice. This is one of the reasons I think left-associativity is a more natural option.

A more simple reason to choose left-associativity over right-associativity for `,` is that left-associativity is the default for an infix operator[^5], which is because this is the most natural way to group things when reading from left to right[^6]. This is particularly true for `,` because of it's left curvature.

You could argue though that a disadvantage of left-associativity is that it is not consistent with lists. List appending is right-associative, and this is for good reason as it makes the first element of the list on the left, and in turn this also fits well with the possibility of infinite lazy lists. Although tuples can't be infinite, right-associativity would still be needed to be able to define a function `first` that always returns you the left-most element of any size tuple, and similarly for the other numeric parts. I think it is not the end of the world though to not be able to consistently extract numbered parts numbered from left to right; often tuple parts will be accessed by destructuring rather than numerically, and secondly we can still define functions `part_n_i` for each `n, i` (e.g. with Template Haskell), which give the `i`th part of a tuple when it is considered to be of size `n`.

On balance I still think left-associativity is the "intended" interpretation for `,`, though right-associativity is still a valid choice, and is the approach taken by HLists.

## Tuples vs HLists

We've acknowledged a link between Tuples and HLists; in fact Tuples and HLists are competing implementations that serve exactly the same purpose, which is to represent a statically typed heterogenous collection of values. The only real difference - aside from the fact that HList's HCons is right-associative - is that the HList implementation relies on more type-level machinery. (I won't cover the definition of HLists here but you can think of HLists as like lists but where the list structure is at the type level as well as the value level.) This type-level structure can make some kinds of generic programming easier.

For example, consider defining a generic `curryN` function on tuples that would work for any tuple size. We can do this using type classes and type-level programming (as opposed to Template Haskell), which I have attempted to do for our tuples in this gist [here](https://gist.github.com/rachel-barrett/51fe297e3df641dad4b72f9cb8b4d5fe). The code compiles and also works as expected on concrete functions. However, the type inference is not possible when applied to parametrically polymorphic functions. For example, suppose we apply `curryN` to the polymorphic function `third :: ((x, y), z) -> z`. In principle the type should be `x -> y -> z -> z`, but the compiler cannot infer this type. The problem is that it cannot determine that `((x, y), z)` is definitely a tuple of size 3, because it cannot infer whether `x` is itself a tuple or not.

By contrast, generic implementations of `curryH` and `uncurryH` for HLists don't have this problem (see gist [here](https://gist.github.com/rachel-barrett/f9eeb933eadea2340d45f46ed3b83a0c) for comparison). This is because with HLists it always makes it explicit which case you are in; you can always match on one of the two cases `HCons a b` and `HNil`. This is not possible with tuples, because it does not have constructors that keep you within a structured family of types; rather it just gives you back a general element of `Type`, and you always need to inspect the type to find out if it's a tuple or not which can't be done polymorphic type parameters.

## The Conclusion

In conclusion, by treating `,` as an infix operator like any other in Haskell, we've seen how it's possible to naturally relate tuples of size n to tuples of size n - 1; this definition is both simpler and has the advantage of making some kinds of generic programming with tuples more natural. It is not necessarily a clear improvement though since it requires a potentially arbitrary choice between left and right associativity, and means you can no longer deduce the size of tuples that have polymorphic parameters. This is not so much a problem for styles of generic programming like Template Haskell which create a separate version of the function for each arity, but does present problems in some cases if you want to define a single generic function that works for each arity[^7].

[^1]: See GHC.Tuple library [here](https://hackage.haskell.org/package/ghc-prim-0.4.0.0/docs/src/GHC-Tuple.html)

[^2]: Note to self: I originally became interested in finding a simple generic implementation of curry_n, because it would be a very important function if each variant of a sum type could only have one type argument, which is a scenario I was considering in [Anonymous Algebraic Data Types](https://blog.rachelbarrett.co.uk/anonymous-algebraic-data-types).

[^3]: Compare this with what `curryN` currently looks like in Template Haskell for Haskell's existing tuples [here](https://wiki.haskell.org/A_practical_Template_Haskell_Tutorial).

[^4]:
    Another useful function is `tuple_n` which constructs an n-tuple from n arguments.
    `tuple_n :: a1 -> a2 -> .... -> an -> (a1, a2, ..., an)`
    Note that this can be constructed by `tuple_n = curry_n id` and this can therefore also easily be generated with Template Haskell.

[^5]: The default infix configuration is left-associativity and highest precedence (`infixl 9`), as described [here](https://www.haskell.org/onlinereport/decls.html#fixity). In the case of tuples we probably don't want the highest precedence, as we expect to be able to do arithmetic within tuples; we probably want a precedence like that of lists, which is 5.

[^6]: Incidentally, I think the fact that left-associativity is the default for an infix operator is another argument in favour of [Infix Order Reversal](https://blog.rachelbarrett.co.uk/infix-order-reversal), since it gives the right-most argument the 'subordinate' role, the same as the first argument of a curried function has.

[^7]: It's not obvious that it is even desirable to have a single generic function that works on all arities, except perhaps for functions like `encode` which you often want to derive generically (and for `encode` you can do this with our tuples by just flattening the automatically derived generic representation). For functions like `curry_n` and `uncurry_n` it seems neater to have generic functions that take a natural number n and produce a generic `curry_n` for arity n. This kind of definition is supported by Template Haskell, and I think you can also create such a function using a dependently typed language according to this article here - [Writing a variadic currying function using dependent types](https://emarzion.github.io/Variadic-Curry/).
