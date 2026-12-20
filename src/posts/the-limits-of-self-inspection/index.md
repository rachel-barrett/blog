---
title: "The Limits of Self-Inspection"
date: 2026-12-20T21:12:32Z
description: 'In mathematics, computing and even natural language, we can construct formal systems: toy "worlds", that often represent something from the real physical…'
categories: ["computer-science", "mathematics", "philosophy"]
---

In mathematics, computing and even natural language, we can construct formal systems: toy "worlds", that often represent something from the real physical world, but also exist independently as just syntax and rules. To describe such "worlds", we need a base language, a "universe" if you like, in which to describe them. (Bear with me a bit in this paragraph as it's going to sound hand-wavy until we get to the examples). For the universe to be able to simulate any world we might want, it must in particular be able to construct worlds out of other worlds, which means being able to treat worlds themselves as "objects" in the language. So universes are necessarily "self-similar": their building blocks can mirror structures in the system itself. I also think of this as "self-inspecting", in the sense that worlds can "inspect" other worlds (in the case where worlds express properties or relationships between objects). <!--teaser-->As you might intuitively expect, there are limits to how much you can make a strict subpart of a system mirror the system, without inadvertently creating infinite regresses, which can ultimately lead to paradoxes. It's surprisingly easy to fall into such a trap though, so it's worth understanding what precisely the limit is[^godel]. There is a theorem which captures this, called "Lawvere's fixed point theorem", which we'll build up to in this article after developing some intuition in the context of a few examples.<!--more-->

## Examples of self-inspecting systems

A canonical introductory example of a "self-inspecting system" is statements in natural language that may be true or false. Statements in natural language are "self-inspecting" as they are able to say things about other statements by quoting them, and a statement can even refer to itself through the use of the word "this". For example in English, I can say "'Pigs can't fly' means the same thing as 'No pig can fly'", which is a sentence talking about sentences. I can also say "This sentence has 5 words", which is a sentence stating a true fact about itself. I could also say "This sentence is self-referential", another true fact that refers to itself. Or I could say "This sentence is not self-referential", still a statement about itself, but this time a false one. For fun, we could also create a self-referential statement that expresses semantic properties of itself not just syntactic ones e.g. "This sentence conveys no useful information".

Let's give another example context to broaden our idea of what we mean by a "self-inspecting system". We could consider the system being the set of all adjectives that can describe words. For example we have words that describe the structure of other words like "polysyllabic", "short", "compound" or "hyphenated", or words that describe semantic or other properties of words like "slang", "informal", "English", "technical", "adjective", "ambiguous", "abstract", "cringe", "polysemic" or "onomatopoeic". Since these adjectives describe words and are also words themselves, the system has the property of being able to inspect itself. We can consider if "informal" is polysyllabic. We can consider if "cringe" is slang. We can consider if "polysyllabic" is short, or "short" is polysyllabic, both false. There is also nothing stopping us applying a word to itself and considering if "polysyllabic" is polysyllabic, which of course it is.

I want to give one more example for now, to triangulate and provide a context outside of natural language and even outside logic. Let us consider the system of all computer programs. The sense in which computer programs can "inspect" other computer programs is that a computer program, being a finite sequence of instructions, can always be encoded as a string of data, and since a computer program can take a string of data as an input, a computer program can act on other computer programs including itself.

## Pushing the limits of self-inspection in each example

Now that we have a triangulation of examples, the next thing to ask is: what does Lawvere's theorem tell us about the limits of self-inspection?
Broadly speaking, it says that

> We cannot have a non-trivial[^nontrivial][^negation] semantic[^semantic] property ("evaluation") of top-level statements that is both globally well-defined and that can be represented internally within the language.[^tarski]

Let's look at what this says in the context of each of the examples.

In the case of statements in natural language, our "evaluation" asks about the truth of statements, and saying that truth can be represented internally within the language is saying that we can build sentences which assert the truth of other sentences. There is nothing stopping us doing this in natural language, for example we can say "The statement 'Pigs can't fly' is true". What Lawvere's theorem tells us in this context is that therefore truth cannot be globally well-defined i.e. there must be some statements which can neither be true nor false. Well you might say this is not a very surprising result, as there are many sentences we can build that aren't true or false - things like questions, commands or exclamations. We can even build sentences which are statements that still don't feel like they are true or false because they don't even make sense, like "The universe is flavourful". So to be clear, we are restricting ourselves to a subset of natural language that represents meaningful statements; let's call these "propositions". Lawvere says that if we allow propositions to refer to other propositions and we allow propositions to internally express truth, then truth can no longer be well-defined across all propositions. That's because we can build a proposition that is a blind spot to truth. In the case of natural language the canonical example is the Liar's Paradox: "This statement is false". The Liar's Paradox can neither be true nor false because if it's true then it's false and vice versa. So if this is a valid proposition in our language then the evaluation of truth cannot be globally well-defined.

You might think well maybe the problem here was in allowing a sentence to refer to itself, before it's even fully formed. There's something weird about starting a proposition with "This proposition" and so maybe that's the reason everything goes wrong, and if we just forbid the formation of that kind of proposition, we wouldn't be able to build a paradox. It turns out the ability for direct self-reference is not a prerequisite, and we can actually form a proposition that doesn't directly refer to itself but still presents the same problem. All that is required to form a paradox is the ability for propositions to refer to other propositions (achieved in natural language through quotation), and for truth to be representable internally within the language. We can create such an example that is a statement in natural language[^quine], but I'm going to defer that for now because I think the second example context illustrates this idea much more clearly.

In the case of adjectives applying to words, saying that truth can be represented within the language is saying that we can create a word whose meaning involves asserting that a word describes another word. Let's spell this out more explicitly, as in this context we can make the example finite.
For simplicity and clarity, let's just consider the following four words:

- polysyllabic (has more than one syllable)
- nasal (features consonant sounds, like /m/ or /n/, which are produced with air passing through the nose[^nasal])
- complex (made up of meaningful parts - roots, prefixes, suffixes)
- isogrammatic (each letter appears the same number of times)

We can draw a table of the results of applying each word to each word

| Word \\ adjective | polysyllabic | nasal | complex | isogrammatic |
| :---------------- | :----------: | :---: | :-----: | :----------: |
| "polysyllabic"    |      ✓       |   ✗   |    ✓    |      ✗       |
| "nasal"           |      ✓       |   ✓   |    ✗    |      ✗       |
| "complex"         |      ✓       |   ✓   |    ✗    |      ✓       |
| "isogrammatic"    |      ✓       |   ✓   |    ✓    |      ✗       |

We are observing each word inspect each other word including itself. These words form a kind of "basis" of the language but we are also going to allow some constructions to build new words from old, that push the limit of self-inspection, and observe that the well-definedness of truth breaks. Firstly we will include all words that can be constructed by applying negation to existing words. For example "not polysyllabic" → monosyllabic. "not complex" → simple. (This is essentially saying that "not" can be internally represented in the language.) So this will give us 4 more words. Now to the key point of allowing the construction of a word whose meaning asserts that a word describes another word. This basically means if we can create a function of a word, built from asserting the truth of a statement created from applying a word to another word, then we can represent that function in the language as a word. For example we can create the word "describes-isogrammatic" which applies to all the words that describe isogrammatic - it essentially switches the order of argument and function. These by themselves (1) aren't that useful and (2) don't sound like words. But we could take things one step further and create a function which takes a word, and asserts that lifting it to its meaning and applying it to itself yields a true statement. If we can represent this in the language then we have a "describes-itself" word. We could also use "self-descriptive", but this actually does happen to have a representation in the English language as a non-hyphenated word - "autological". In the above table, this describes all words whose diagonal entry is true, namely "polysyllabic" and "nasal". And to complete the set of words, if we allow construction of words through evaluation and construction of words through negation, we should also include words formed by a combination of the two constructions. So this means we have words for all the possibilities like "doesn't-describe-isogrammatic" etc, and of course the negation of our special "autological", which also has a name in the English language - "heterological".

Now that we've allowed "truth" and "negation" to be represented within the language, Lawvere's limit of self-inspection tells us that truth can no longer be well-defined for the application of all words to other words i.e. there is an application of a word to another word that can neither be true nor false. I think it's a good idea to test this by trying to fill out the above table for the new words:

| Word \\ adjective | polysyllabic | nasal | complex | isogrammatic |  …  | autological | heterological |
| :---------------- | :----------: | :---: | :-----: | :----------: | :-: | :---------: | :-----------: |
| "polysyllabic"    |      ✓       |   ✗   |    ✓    |      ✗       |     |      ✓      |       ✗       |
| "nasal"           |      ✓       |   ✓   |    ✗    |      ✗       |     |      ✓      |       ✗       |
| "complex"         |      ✓       |   ✓   |    ✗    |      ✓       |     |      ✗      |       ✓       |
| "isogrammatic"    |      ✓       |   ✓   |    ✓    |      ✗       |     |      ✗      |       ✓       |
| …                 |              |       |         |              |     |             |               |
| "autological"     |      ✓       |   ✗   |    ✓    |      ✗       |     |      ?      |       ?       |
| "heterological"   |      ✓       |   ✗   |    ✓    |      ✗       |     |     ??      |      ??       |

When you are trying to fill out the result of applying autological to all the words, you effectively look up the result of that word in its diagonal, and copy the result. It's a funny experience because when you get to applying autological to "autological", you realise that the square you are trying to look up from is the same as the square you are trying to fill in. So you kind of get stuck in an endless loop. But you figure... if there are no constraints perhaps it's fine to pretend it's true. When you get to asking if "heterological" is autological you are then directed to look at the diagonal of "heterological" which hasn't been filled in yet. Then if you try to ask whether "heterological" is heterological, you are asking if "heterological" is not autological which is the negation of the cell we were just previously trying to fill in. So we are stuck in this unsolvable loop where the two cells marked with ?? both have to match and have to not match. The question 'is "heterological" heterological?' is therefore unanswerable and so now truth is no longer well-defined. You can think of this expression as a blind spot that comes from the fact that "autological" is able to exist on two levels at the same time, once as itself and once as its negation; saying that "heterological" is heterological is on one level saying that it is autological and on another level saying that it is not autological.
This example is known as the Grelling–Nelson paradox[^grelling].

Let's now look at our third example of computer programs.
For simplicity's sake let's consider computer programs that take as input a natural number, and output a natural number. This is without loss of generality, as every computer program can be encoded to be one like this[^pairing]. Now because programs are a finite sequence of instructions, we can always encode them as data, in an obvious way as a string of text, but also as a natural number by finding a way to encode strings as numbers. This gives us a way to interpret a computer program applying to other computer programs and we can construct an (infinite) table analogous to the above for words, that gives the full mapping of inputs to outputs.
With programs being a sequence of instructions that can contain loops that may not terminate, we have to also always consider the possibility that a program does not terminate (or "halt") for a particular input. Although this is not a valid output of a function, we can still treat it like a value when looking at functions extrinsically as a graph from inputs to outputs. We call the result "undefined" and give it a symbol ⊥. Then in our table, some of the values will be natural numbers, but some will be ⊥, corresponding to the function never terminating.

| Number \\ function | `f[0]` | `f[1]` | `f[2]` | `f[3]` |  …  |
| :----------------- | :----: | :----: | :----: | :----: | :-: |
| 0                  |   6    |   ⊥    |   2    |   0    |     |
| 1                  |   5    |   ⊥    |   1    |   1    |     |
| 2                  |   ⊥    |   ⊥    |   0    |   0    |     |
| 3                  |   3    |   ⊥    |   1    |   1    |     |
| …                  |        |        |        |        |     |

Looking at functions extrinsically, this graph should be well-defined i.e. in principle every program applied to an input should either not terminate or terminate and return a valid natural number. But if we now ask the question of whether we can represent this property of a function halting on an input, as a function _inside_ the system - let's call the hypothetical program `halts(f, x)`, which takes a program `f` (passed in as its code) together with an input $x$ (the two arguments can be packed into a single natural number, as described in footnote [^pairing]) - we will see that, analogous to the above, we run up against the limits of self-inspection. In this case the property of halting can act as analogous to how truth does in a logical system, and the property that makes it work is that it is a well-defined function that has at least two different possible outputs (the simplest possible example being a boolean predicate that can be either true or false). Note the importance of the function being well-defined - when you allow functions that can return undefined you cannot then flip the result to something else as there is nothing you can do to switch an undefined back into a defined result. Let's fill in the details now. Just as in the above example with words, we look along the diagonal of the table: `halts(f[x], x)` asks whether the program `f[x]` halts when applied to its own code $x$. (We use the natural numbers 1 and 0 to represent true and false respectively.) We can then build a program that does the opposite of what it finds on the diagonal: if `f[x]` halts on `x`, it deliberately loops forever, and if `f[x]` doesn't halt on `x`, it returns 0. Let's call it `heterohalts`, since it plays the role of "heterological" in the words example:

```
heterohalts(x) = if halts(f[x], x) then loop() else 0
```

(where the program `loop()` just calls itself and so loops forever). This is like negation, because whether heterohalts halts on `x` is the opposite of whether `f[x]` halts on `x`. If `halts` is a program, then heterohalts is a program `ℕ → ℕ` too, since all it does is call `halts` and then either loop or return 0. And since our table is a complete list of all such programs, there is some natural number n which is its encoding (which we'll also write as ⌈heterohalts⌉), and we can add heterohalts to our table as both a column and a row.

| Number \\ function  | `f[0]` | `f[1]` |   `f[2]`   | `f[3]`  |  …  | `heterohalts` |
| :------------------ | :----: | :----: | :--------: | :-----: | :-: | :-----------: |
| 0                   |   6    |   ⊥    |     2      |    0    |     |       ⊥       |
| 1                   |   5    |   ⊥    |     1      |    1    |     |       0       |
| 2                   |   ⊥    |   ⊥    |     0      |    0    |     |       ⊥       |
| 3                   |   3    |   ⊥    |     1      |    1    |     |       ⊥       |
| …                   |        |        |            |         |     |               |
| `n (⌈heterohalts⌉)` |   9    |   ⊥    | `abs(n-2)` | `n % 2` |     |      ??       |

Completing the table for heterohalts we run into the same issue that we did with calculating the truth value for the word heterological when applied to itself; namely that heterohalts has been defined such that the value of `halts(heterohalts, n)` (does heterohalts halt on its own code?) is the negation of itself.
This makes `halts(heterohalts, n)` have to be undefined, and therefore our assumption that we could represent the globally well-defined `halts` predicate inside the language must have been wrong. This is a famous result in computer science, essentially due to Turing, that goes by the name of the "Halting Problem"[^halting].

I think this is an interesting example, because mechanically it is the same proof as our toy example with words, but it expands our idea of the contexts in which this kind of argument applies. It doesn't just apply to logic-like systems where we have a notion of truth, but rather to any well-defined mapping that can take at least two values that can be flipped. This is usually in the form of a proposition that takes on true/false values, and where negation takes the role of flipping the values. The other slight difference is in the conclusion; in the case of natural language our conclusion was that truth was not well-defined even at the highest level whereas in the case of computer programs we know that whether or not a program halts is a well-defined concept, so our conclusion is instead that we cannot represent it internally in the language as a program.

In the case of natural language, truth is not a globally well-defined concept because we allow ourselves to refer to truth inside the language. This is because in natural language our goal is to maximise expressibility. For example we want to be able to say things like "What you just said is not true", rather than have to always re-state the opposite of what someone has just said to argue with them. The cost of this expressibility is the possibility for paradoxes. In the case of natural language this doesn't really cause any harm at all.

## Application to the foundations of mathematics

Although in natural language we don't really care about paradoxes, if we are trying to construct a system of logic, for example to serve as a foundation for all mathematical knowledge, we really do. The reason is that if we have a paradox we can prove any statement, including false ones. If we can prove all statements then proof itself as a method for verifying knowledge becomes entirely useless and the foundation of mathematics crumbles. Let's see how a paradox allows us to prove all statements. A paradox gives us a statement $P$ that is equivalent to its negation: symbolically $P \Leftrightarrow \neg P$. This is actually equivalent to a contradiction stating that both $P$ and $\neg P$ are simultaneously true (symbolically written $P \land \neg P$), assuming a basic property of negation[^lem]. (To see why: first suppose $P$ were true; then, by the equivalence, $\neg P$ would also be true, which contradicts $P$. So $P$ cannot be true, i.e. we have proved $\neg P$. But then, using the equivalence in the other direction, $\neg P$ gives us $P$. So we have both $P$ and $\neg P$ being true). From a contradiction, we can prove any proposition $Q$ as follows. Consider an arbitrary proposition $Q$, and consider the disjunction $P \lor Q$ (the statement that is true when $P$ or $Q$ is true). $P \lor Q$ must be a true statement because $P$ is true. But also $P \lor Q$ implies $\neg P \Rightarrow Q$ (read as not $P$ implies $Q$), and because we also have that $\neg P$ is true we can then, by modus ponens, deduce $Q$. $Q$ was any arbitrary proposition, and therefore the same proof could prove any statement, whether it is true or false.

So in short, paradoxes in mathematics are disastrous. And it turns out, just like with natural language, it is easy to stumble into the same trap when creating a foundation of mathematics. Indeed Bertrand Russell discovered there was a paradox inherent in the dominant foundation of mathematics at the time, which is now called naive set theory. This paradox is called "Russell's paradox". Armed with the concepts we have seen in a few slightly more tangible examples, let's see how we can get "Russell's paradox" as just another application of the same method (Lawvere's). First, what is set theory? In set theory, a set is any well-defined collection of objects - for example, the set of all even numbers. It is possible for sets to contain other sets, including themselves and this is the sense in which the system is self-inspecting. Given an element $x$ and a set $X$, you can ask if $x$ is a member of $X$ (written $x \in X$) and this is a well-defined function on all elements and sets that always returns true or false. In naive set theory, there is a universal set $U$, which contains all sets, and for any well-defined predicate $P(x)$, you can form the set of all objects satisfying $P$, written $\{x \mid P(x)\}$ - this is called the principle of Unrestricted Comprehension. But then we have all the ingredients to construct a paradox as follows: set membership is a well-defined function across all sets, so in particular we can construct a predicate on sets $P(X) = X \in X$. (This is a bit of a weird predicate to think about but we know some sets certainly satisfy it because for example the universal set $U$ does.) We can also construct its negation $R(X) = \neg (X \in X)$, as a well-defined predicate. But then, because of the principle of unrestricted comprehension, for every predicate we also have a set of all elements that satisfy it so in particular we have a set for the predicate $R$: $\lceil R \rceil = \{x \mid R(x)\}$.

The below table illustrates these relationships.

| Set \\ predicate  | $\in \emptyset$ | $\in \{\emptyset\}$ | $\in U$ |  …  | $P$ | $R$ |
| :---------------- | :-------------: | :-----------------: | :-----: | :-: | :-: | :-: |
| $\emptyset$       |        ✗        |          ✓          |    ✓    |     |  ✗  |  ✓  |
| $\{\emptyset\}$   |        ✗        |          ✗          |    ✓    |     |  ✗  |  ✓  |
| $U$               |        ✗        |          ✗          |    ✓    |     |  ✓  |  ✗  |
| …                 |                 |                     |         |     |     |     |
| $\lceil P \rceil$ |        ✗        |          ✗          |    ✓    |     |  ?  |  ?  |
| $\lceil R \rceil$ |        ✗        |          ✗          |    ✓    |     | ??  | ??  |

Then we get the paradox by asking if $\lceil R \rceil$ is in $\lceil R \rceil$, because
$$\lceil R \rceil \in \lceil R \rceil \Leftrightarrow R(\lceil R \rceil) \Leftrightarrow \neg (\lceil R \rceil \in \lceil R \rceil).$$
So in short, set membership being a well-defined predicate together with having every predicate being representable as a set, is what allows us to represent set membership within the language itself as a set. As we have seen, it is this ability to represent a globally well-defined predicate within the language itself as an object, that makes it possible to construct a blind spot where the predicate cannot be well-defined, thus creating the paradox.[^russell]

## Lawvere's fixed point theorem

We've seen quite a few examples now whose proof follows the same pattern. With words and descriptions though, it's not straightforward to see these as just examples of exactly the same thing. For example some talk about truth, but as we've seen we can see the same patterns when we are just talking about whether a program halts or not. In some we can draw a finite table to illustrate it, some we need an infinite table, and for the example of sets it's actually not even theoretically possible to list all the rows one after another (though the table is still a harmless visual). (This is by a very cool result called Cantor's theorem, which is incidentally another application of Lawvere[^cantor]). But we can find a way to define and prove this result abstractly i.e. by only talking about properties of things, without saying what those things are. With an abstract description, all the examples above become mere instances of the general abstract proof. Also we gain clarity about exactly what properties are required to make the proof work which could have been implicitly assumed when dealing with specific examples.
We'll take a look at the abstract result now - "Lawvere's fixed point theorem"[^lawvere].

We start with a base set $X$. This is our set which describes data, like the words or natural numbers from our previous examples. Then we have a set of functions from $X$ to some target set $Y$, which "act" on our base data, like the adjectives or programs `ℕ → ℕ` from our previous examples. Often the target set $Y$ is $\mathrm{Bool}$ and these functions represent predicates. This set of functions doesn't need to include all functions from $X$ to $Y$, but we do require that we can construct a certain function within the set, which we will describe shortly. Let's represent this subset of functions $X \to Y$ as ${}_{\subseteq}Y^X$.

First we require there to be a pair of inverse mappings $\mathrm{decode} : X \to {}_{\subseteq}Y^X$ and $\mathrm{encode} : {}_{\subseteq}Y^X \to X$. This is what allows us to see the functions as data and vice versa and therefore allows us to apply a function to another function. In other words, this is the bit that makes our system self-inspecting. (We will introduce a bit of notation as shorthand for encode; if we have a function $f$, we can write $\lceil f \rceil$, for the encoding of $f$ as data i.e. $\mathrm{encode}(f)$). (Actually saying that these functions are inverse is too strong a requirement; we actually only need to be able to apply the inverse one way round which we'll see later.)

Then we can construct a "problematic" function $g : X \to Y$, by first duplicating the input $x$, decoding one of the copies as a function $f$, applying $f$ to $x$ (which we'll write as $f(x)$ or $\mathrm{eval}(f, x)$), and then applying a transform function $p : Y \to Y$ to our result. (In most of our examples, $Y$ has been the set of booleans, and $p$ has been the negation function). This is illustrated in the diagram below. This $g$ is the analogue of our paradoxical word "heterological".

![Constructing the function $g$ in Lawvere's fixed point theorem](lawvere-fixed-point.svg "Figure 1")

Now if our subset ${}_{\subseteq}Y^X$ contains $g$, i.e. the subset of functions that can be encoded is closed under the process of forming a function by the above method, which is to say that the evaluation operator composed with the function $p$ can be represented internally in the language, then we can encode it to $\lceil g \rceil$.

Then we can consider the application $g(\lceil g \rceil)$ in two ways, both as itself and by expanding the definition of $g$:

$$g(\lceil g \rceil) = p(\mathrm{eval}(\mathrm{decode}(\lceil g \rceil), \lceil g \rceil)) = p(g(\lceil g \rceil))$$

(Above is where we have used the fact that $\mathrm{decode}$ and $\mathrm{encode}$ are inverses. We actually only needed that $\mathrm{decode}(\mathrm{encode}(g)) = g$, which is weaker than saying the functions are inverse. It is sufficient to say that $\mathrm{decode}$ is a left-inverse of $\mathrm{encode}$, or even just that $g$ has a pre-image under the $\mathrm{decode}$ function.)

So we deduce that either $p$ has a fixed point $g(\lceil g \rceil)$...

Or, if we have set things up so $p$ does not have a fixed point, then this must mean that $g(\lceil g \rceil)$ is not well-defined which is either because the evaluation function itself is not well-defined or because we actually cannot represent $g$ within the language.

Now we are ready for a formal statement of Lawvere:

> _Lawvere_: Let $X$ be a set, and $\mathrm{decode}: X \to Y^X$ a function that maps elements of $X$ to functions $X \to Y$. Write ${}_{\subseteq}Y^X$ for the image of this $\mathrm{decode}$ function. Let $p : Y \to Y$ be any map such that the function
> $$ g : X \to Y = p \circ \mathrm{eval} \circ (\mathrm{decode} \times \mathrm{id}) \circ \Delta$$
> is representable by a code $\lceil g \rceil$, under the decoding.
>
> Then $p$ has a fixed point, $g(\lceil g \rceil)$.
>
> Contrapositive: If $p: Y \to Y$ does not have a fixed point, then a $\mathrm{decode}$ function with $g$ in the image cannot exist.

---

## Revisiting examples as applications of Lawvere

Here is how each of our examples fits this statement. (I have also included examples from footnotes [^quine] and [^cantor]). In every case $g(x)$ is $p(\mathrm{decode}(x)(x))$, i.e. "flip what's on the diagonal". For programs, $Y$ is $\{$halts, loops$\}$ and $p$ swaps the two; in every other example, $Y$ is $\mathrm{Bool}$ and $p$ is negation:

| Example                     | $X$                          | $\mathrm{decode}(x)(x')$ ("evaluation") | $g$                                               | Conclusion                                          |
| :-------------------------- | :--------------------------- | :-------------------------------------- | :------------------------------------------------ | :-------------------------------------------------- |
| Natural language (Quine)    | phrases                      | is $x$ true of $x'$?                    | "yields falsehood when preceded by its quotation" | truth isn't well-defined                            |
| Words (Grelling and Nelson) | adjectives                   | is "$x'$" $x$?                          | heterological                                     | "is 'heterological' heterological?" has no answer   |
| Programs (Turing)           | $\mathbb{N}$ (program codes) | does program $x$ halt on input $x'$?    | halting behaviour of `heterohalts`                | `halts` can't be a program                          |
| Naive sets (Russell)        | sets                         | is $x' \in x$?                          | $R(x) = x \notin x$                               | $\lceil R \rceil \in \lceil R \rceil$ has no answer |
| Cantor's theorem            | any set $A$                  | is $x' \in S(x)$?                       | $x \notin S(x)$                                   | $S : A \to \mathcal{P}(A)$ can't be onto            |

In every row $p$ has no fixed point, so the theorem says something has to give. In the natural language, words and naive sets rows, $g$ really can be represented in the language, so what gives is the well-definedness of truth itself. In the programs and Cantor rows we know the values are well-defined (a program either halts or it doesn't; an element either is in a subset or it isn't), so what gives instead is the representability of $g$.

_Acknowledgement: Claude, Anthropic's AI assistant, helped with editing this article, including drafting some of the footnotes._

[^godel]: I have developed an interest in this as part of my recent goal to understand Gödel's Incompleteness Theorem, which I've been approaching with the help of the wonderful book 'Gödel, Escher, Bach' by Douglas Hofstadter (1979). Gödel's Incompleteness Theorem is about how such limits of self-inspection constrain what we can hope to prove within any formal mathematical system of logic, and I'll write more about it in a follow-on article.

[^nontrivial]: Non-trivial means that the property takes on more than one value (for different inputs).

[^negation]: I have omitted an important precondition here to keep the statement catchy: the set of possible values of the evaluation must have a function with no fixed point (such as negation), and that function must itself be representable in the language. This is what "non-trivial" is hinting at (because having no fixed point requires there being more than one value).

[^semantic]: A property being semantic means that it only depends on the meaning of statements (what they "evaluate" to) and not how they are written.

[^tarski]: In most cases this non-trivial semantic property is just "truth", and with this wording, this is often called "Tarski's Undefinability Theorem". I have tried to be more general here to also include the Halting Problem which is so closely related. The Halting Problem also generalises to Rice's Theorem, which the wording also tries to encompass. The original references are Alfred Tarski (1933), "The Concept of Truth in Formalized Languages" (not freely available online, but the [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/entries/tarski-truth/) has a good overview), and H. G. Rice (1953), ["Classes of Recursively Enumerable Sets and Their Decision Problems"](https://doi.org/10.1090/S0002-9947-1953-0053041-6).

[^quine]: This footnote will make most sense to come back to at the end of reading the article! The standard example is "Quine's paradox": '"yields falsehood when preceded by its quotation" yields falsehood when preceded by its quotation.' The sentence never says "this" but still ends up asserting its own falsehood, just like the Liar's Paradox. Feeding a phrase its own quotation is the same "diagonal" step as applying a word to itself. Quine's paradox is from W. V. O. Quine (1962), ["The Ways of Paradox"](https://math.dartmouth.edu/~matc/Readers/HowManyAngels/WaysofParadox/WaysofParadox.html).

[^nasal]: The test for whether a word is nasal is pinching your nose and seeing if you can say the word clearly or not. If you can't, it's nasal.

[^grelling]: I first came across this excellent example in C. A. R. Hoare and D. C. S. Allison (1972), ["Incomputability"](https://doi.org/10.1145/356603.356606), which in turn references Kurt Grelling's paper "The logical paradoxes" (_Mind_, 1936). The paradox itself goes back to Grelling and Nelson in 1908.

[^pairing]: For example, even a program with two inputs can be represented as a program with one input, by mapping the pair of numbers $(a, b)$ to the single number $2^a 3^b$.

[^halting]: The Halting Problem is often proved in a way that looks more like the Liar's Paradox: assume `halts` exists, and write a program that asks `halts` about _itself_ and then does the opposite. This relies on a program being able to refer to its own code, the analogue of "this" in "This statement is false". That is in fact legitimate for programs, because any program can be written so that it has access to its own source code. (This is from Kleene's Recursion Theorem, which can incidentally also be proved by Lawvere). But the diagonal version given here doesn't need it, just as Quine's sentence doesn't need "this". The original paper is Alan Turing (1936), ["On Computable Numbers, with an Application to the Entscheidungsproblem"](https://doi.org/10.1112/plms/s2-42.1.230).

[^lem]: Note that I originally thought that this equivalence required the "Law of excluded middle" (written symbolically as $P \lor \neg P$), but it actually turned out to be true in intuitionistic logic too. Specifically what this equivalence requires is a basic property of negation called "Negation introduction", which says you can infer $\neg P$ if assuming $P$ leads to a contradiction (or $\bot$). A specific case of this is the "law of non-contradiction", written symbolically as $\neg (P \land \neg P)$. The way I like to think of the "law of non-contradiction" and the "law of excluded middle" is that together they are saying that that the mapping from logical statements to boolean truth values is a well-defined function; the "law of non-contradiction" part says that every input is mapped to at most one output, and the "law of excluded middle" part says that each input is mapped to at least one output - together they say every input is mapped to exactly one boolean truth value, either true or false. In a logic without the "law of excluded middle", while you could allow "undefined" as a possible truth value, you still can't prevent it from being over-defined when there's a paradox, which is what allowed us to prove anything.

[^russell]: How was Russell's paradox resolved? Russell's own answer was his theory of types, which sorts objects into levels so that a set can only contain objects from a lower level, making "$X \in X$" meaningless rather than true or false. The foundation most mathematicians use today, Zermelo–Fraenkel set theory, instead replaces unrestricted comprehension with the axiom of specification: you can only form $\{x \in A \mid P(x)\}$, the members of an _already existing_ set $A$ that satisfy $P$. Sets are built up from below, starting from the empty set, and there is no universal set. If you rerun Russell's argument with $R_A = \{x \in A \mid x \notin x\}$, there is no contradiction; you just learn that $R_A \notin A$. In the language of this article, the predicate $R$ is no longer represented by any set, so the blind spot never forms. Russell famously described the paradox in a letter to Frege: Bertrand Russell (1902), ["Letter to Frege"](https://bracers.mcmaster.ca/53946).

[^lawvere]: F. William Lawvere (1969), ["Diagonal arguments and cartesian closed categories"](https://tac.mta.ca/tac/reprints/articles/15/tr15abs.html). After writing this article, I discovered another published article which takes a similar approach of giving a readable account of the many applications of Lawvere using only sets and functions, thought it is for a mathematical rather than general audience : Noson Yanofsky (2003), ["A Universal Approach to Self-Referential Paradoxes, Incompleteness and Fixed Points"](https://arxiv.org/abs/math/0305282).

[^cantor]: Incidentally, Cantor's theorem can also be seen as a straightforward application of Lawvere's fixed point theorem. A subset of $X$ is the same thing as a predicate $X \to \mathrm{Bool}$, so take $Y = \mathrm{Bool}$ and $p$ to be negation, which has no fixed point. The contrapositive of Lawvere then says that no function from $X$ onto its set of subsets can exist; in other words, $X$ always has strictly more subsets than elements.
